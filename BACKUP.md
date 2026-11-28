# Database backups

The portfolio database (`medireach_portfolio` on MongoDB Atlas) is backed up
**every night at 02:00 India time** by GitHub Actions
(`.github/workflows/db-backup.yml`).

| | Kept for |
|---|---|
| Daily backup | 30 days |
| Sunday backup (weekly) | 90 days |

Each backup is one encrypted file, `medireach-db-YYYY-MM-DD.archive.gz.gpg`.
The clinic software's database (`medireach`) is never touched.

## What is mongodump?

`mongodump` is MongoDB's official backup tool. It reads every collection
(doctors, clinics, hospitals, website forms, payments, settings, logins…)
and writes them, with their indexes, into one file. `mongorestore` is its
partner: it puts that file back into a database. Both are in the free
[MongoDB Database Tools](https://www.mongodb.com/try/download/database-tools).

Why we need it: the database is on Atlas's free **M0** tier, which has **no
automatic backups**. Without these files, deleted or overwritten data is gone.

## Why the files are encrypted

This GitHub repository is **public**. Anyone can see the workflow runs, so
the backup is encrypted (AES-256 with gpg) with a password only you have,
`BACKUP_PASSPHRASE`. Without that password the file is useless, to an
attacker and to you. **Keep the password somewhere safe outside GitHub**:
a password manager, plus a written copy.

## One-time setup

Do this when real doctors start going live. Until the two secrets exist, the
nightly run skips itself quietly (no failure emails).

1. Create a password: 30+ random characters (a password manager can
   generate one). Save it in your password manager **first**.
2. On GitHub: **SymHealthTech/medireach → Settings → Secrets and variables
   → Actions → New repository secret**, and add:
   - `BACKUP_PASSPHRASE`: the password from step 1.
   - `MONGODB_URI`: a production connection string. Best: a separate
     read-only user, so this secret can never change data. Atlas →
     Database Access → **Add New Database User** → password login →
     **Specific Privileges** → `read` on database `medireach_portfolio`.
     Then copy the cluster's connection string (Connect → Drivers) and put
     that user's name and password in it.
3. **Actions → Database backup → Run workflow** to make the first backup
   now. It takes about a minute; a green tick means the backup was made,
   encrypted and checked.

If a backup fails, GitHub emails the repository owner.

> GitHub pauses scheduled workflows in a repository with no commits for 60
> days. If that happens, GitHub emails you; open **Actions → Database
> backup** and click **Enable workflow**.

## How to recover data

### 1. Get the tools (once)

- **MongoDB Database Tools**: download the Windows `.zip` from the link
  above, unzip it, and use the `bin` folder (or add it to `PATH`).
- **gpg**: already included in Git for Windows ("Git Bash").

### 2. Download a backup

GitHub → **Actions → Database backup** → click the run for the day you want
→ **Artifacts** → download `medireach-db-YYYY-MM-DD`. Unzip it: inside is
`medireach-db-YYYY-MM-DD.archive.gz.gpg`.

Pick the last backup from **before** the problem happened.

### 3. Decrypt it

In Git Bash, in the folder with the file:

```bash
gpg --output backup.archive.gz --decrypt medireach-db-YYYY-MM-DD.archive.gz.gpg
```

It asks for `BACKUP_PASSPHRASE`.

### 4. Restore into a separate database first (safe: changes nothing live)

```bash
mongorestore --uri="<production MONGODB_URI>" --archive=backup.archive.gz --gzip \
  --nsFrom="medireach_portfolio.*" --nsTo="medireach_restore.*"
```

This writes a copy called `medireach_restore` next to the live one. Look at
it in Atlas (**Browse Collections**) or with `mongosh` and confirm it has
what you need.

### 5a. Put back one record or one collection

For a deleted doctor, copy the record from `medireach_restore` back into
`medireach_portfolio` (Atlas → Browse Collections, or `mongosh`). To replace
one whole collection, e.g. `doctorprofiles`:

```bash
mongorestore --uri="<production MONGODB_URI>" --archive=backup.archive.gz --gzip \
  --nsInclude="medireach_portfolio.doctorprofiles" --drop
```

`--drop` deletes that collection's current contents first, so anything
added since the backup is lost. Check step 4 first.

### 5b. Put back the whole database (disaster recovery)

```bash
mongorestore --uri="<production MONGODB_URI>" --archive=backup.archive.gz --gzip \
  --nsInclude="medireach_portfolio.*" --drop
```

Everything changed after the backup is lost, so use this only when the live
data is broken or gone. Then redeploy on Vercel (or republish one site) so
the pages refresh from the restored data.

### 6. Clean up

Delete `backup.archive.gz` and the downloaded files from your computer (they
contain all the data unencrypted), and drop the check copy:

```bash
mongosh "<production MONGODB_URI>" --eval 'db.getSiblingDB("medireach_restore").dropDatabase()'
```

## Practise once

A backup is only useful if restoring works. Once a quarter, do steps 2–4 and 6
with a recent backup. It takes about 10 minutes.

## Extra safety (optional)

- **A copy off GitHub:** once a month, download the latest Sunday backup and
  keep it on Google Drive or an external disk. It's encrypted, so that is safe.
- **Paid Atlas tier (M10 and up):** adds automatic snapshots with
  point-in-time restore, alongside these files.
