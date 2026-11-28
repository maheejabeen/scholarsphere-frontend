import { describe, expect, it } from "vitest";
import { matchesTopic, normaliseType, resourceTypes, topics } from "../data/catalogConfig.js";
import { formatDateTime } from "../utils/format.js";
import { teamMembers } from "../data/teamMembers.js";

describe("resource type matching", () => {
  it("treats singular/plural and case the same", () => {
    expect(normaliseType("Research Papers")).toBe("research paper");
    expect(normaliseType("research paper")).toBe("research paper");
    expect(normaliseType("Book")).toBe("book");
    expect(normaliseType("LEARNING_RESOURCE")).toBe("learning resource");
  });

  it("has a page for each of the four resource types", () => {
    expect(resourceTypes.map((type) => type.slug)).toEqual([
      "books",
      "journals",
      "research-papers",
      "learning-resources",
    ]);
  });
});

describe("topic matching", () => {
  const cs = topics.find((topic) => topic.slug === "computer-science");
  it("matches on subject", () => {
    expect(matchesTopic({ subject: "Computer Science", title: "x" }, cs)).toBe(true);
  });
  it("does not match unrelated resources", () => {
    expect(matchesTopic({ subject: "History", title: "Ancient Rome" }, cs)).toBe(false);
  });
});

describe("dates", () => {
  it("never invents a date", () => {
    expect(formatDateTime(null)).toBe("Date not recorded");
    expect(formatDateTime("not a date")).toBe("Date not recorded");
  });
});

describe("team data", () => {
  it("keeps the three verified members with their student IDs", () => {
    expect(teamMembers.map((member) => [member.name, member.studentId])).toEqual([
      ["PATHAN MAHE JABEEN", "2400032667"],
      ["ADITYA KUMAR", "2400032529"],
      ["DANISH MOHAMMED", "2400031038"],
    ]);
  });
});
