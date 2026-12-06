import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { storyBlocks, storyPlainText, storyTitle } from "@/lib/story";
import { SAMPLE_PUBLIC_DOCTORS } from "@/fixtures/sample-public";
import ClassicPortfolio from "@/templates/portfolio/classic";
import T2Portfolio from "@/templates/portfolio/t2";
import T3Portfolio from "@/templates/portfolio/t3";
import T4Portfolio from "@/templates/portfolio/t4";
import T5Portfolio from "@/templates/portfolio/t5";
import type { PublicDoctor } from "@/templates/types";

const PASTED = `# Running: A Simple Habit for a Healthier and Happier Life

**Category:** Fitness & Lifestyle **Author:** Dr. Nitin Desai **Reading Time:** 4–5 minutes

---

## Why I started

It began with *one* morning run
around the lake.

- Better sleep
- **More** energy

1. Start slow
2) Rest days matter`;

describe("Beyond medicine story formatting", () => {
  it("turns pasted Markdown into headings, bold, italic and lists", () => {
    expect(storyBlocks(PASTED)).toEqual([
      { kind: "h", spans: [{ text: "Running: A Simple Habit for a Healthier and Happier Life" }] },
      {
        kind: "p",
        spans: [
          { text: "Category:", bold: true },
          { text: " Fitness & Lifestyle " },
          { text: "Author:", bold: true },
          { text: " Dr. Nitin Desai " },
          { text: "Reading Time:", bold: true },
          { text: " 4–5 minutes" },
        ],
      },
      { kind: "h", spans: [{ text: "Why I started" }] },
      { kind: "p", spans: [{ text: "It began with " }, { text: "one", italic: true }, { text: " morning run around the lake." }] },
      { kind: "ul", items: [[{ text: "Better sleep" }], [{ text: "More", bold: true }, { text: " energy" }]] },
      { kind: "ol", items: [[{ text: "Start slow" }], [{ text: "Rest days matter" }]] },
    ]);
  });

  it("leaves plain text alone and drops stray markers", () => {
    expect(storyBlocks("First para.\nSame para.\n\nSecond, 5 * 3 = 15 and snake_case_word.")).toEqual([
      { kind: "p", spans: [{ text: "First para. Same para." }] },
      { kind: "p", spans: [{ text: "Second, 5 * 3 = 15 and snake_case_word." }] },
    ]);
    expect(storyBlocks("An **unclosed bold")).toEqual([{ kind: "p", spans: [{ text: "An unclosed bold" }] }]);
    expect(storyBlocks("**Bold and *italic* inside**")).toEqual([
      { kind: "p", spans: [{ text: "Bold and ", bold: true }, { text: "italic", bold: true, italic: true }, { text: " inside", bold: true }] },
    ]);
    expect(storyBlocks("")).toEqual([]);
    expect(storyPlainText(storyBlocks(PASTED))).toContain("Category: Fitness & Lifestyle");
  });

  it("drops an opening heading that repeats the title", () => {
    const blocks = storyBlocks(PASTED, "Running: a simple habit for a healthier and happier life");
    expect(blocks[0]).toMatchObject({ kind: "p" });
    expect(storyBlocks(PASTED, "Something else")[0]).toMatchObject({ kind: "h" });
  });

  it("cleans the title", () => {
    expect(storyTitle("# **Running:** A *Simple* Habit")).toBe("Running: A Simple Habit");
    expect(storyTitle("From a 5 km run to the marathon")).toBe("From a 5 km run to the marathon");
  });

  const base = Object.values(SAMPLE_PUBLIC_DOCTORS)[0]!;
  const doctor: PublicDoctor = {
    ...base,
    interestsStory: { title: "Running", blocks: storyBlocks(PASTED) },
    awards: [{ title: "Gold medal", awardingBody: "BJ Medical College", year: 2008, photo: { url: "https://res.cloudinary.com/x/award.jpg", alt: "Gold medal certificate" } }],
  };
  const designs = { classic: ClassicPortfolio, t2: T2Portfolio, t3: T3Portfolio, t4: T4Portfolio, t5: T5Portfolio };

  for (const [key, Design] of Object.entries(designs)) {
    it(`${key}: renders bold / headings / lists without stars and shows award photos`, () => {
      const html = renderToStaticMarkup(createElement(Design, { doctor, seo: { heading: createElement("h1", null, doctor.fullName), intro: "INTRO" } }));
      expect(html).not.toContain("**");
      expect(html).toMatch(/<strong[^>]*>Category:<\/strong>/);
      expect(html).toMatch(/<h4[^>]*>.*Why I started.*<\/h4>/);
      expect(html).toMatch(/<ul[^>]*list-disc/);
      expect(html).toMatch(/<ol[^>]*list-decimal/);
      expect(html).toContain('alt="Gold medal certificate"');
    });
  }
});
