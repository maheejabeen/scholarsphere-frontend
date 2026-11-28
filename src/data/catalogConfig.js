// Shared catalog settings: resource types, topics and manual featuring.

/** Resource-type pages. `match` is compared with a resource's type after normalising it. */
export const resourceTypes = [
  {
    slug: "books",
    label: "Books",
    match: "book",
    description: "Book-length learning material and textbooks in the catalogue.",
  },
  {
    slug: "journals",
    label: "Journals",
    match: "journal",
    description: "Journal issues and journal articles in the catalogue.",
  },
  {
    slug: "research-papers",
    label: "Research Papers",
    match: "research paper",
    description: "Individual research papers and academic studies in the catalogue.",
  },
  {
    slug: "learning-resources",
    label: "Learning Resources",
    match: "learning resource",
    description: "Notes, guides and other study material in the catalogue.",
  },
];

/** "Research Papers" -> "research paper", "Books" -> "book". */
export function normaliseType(type) {
  return String(type || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/s$/, "");
}

/**
 * Explore Topics. A resource belongs to a topic when its subject, topics, title or description
 * contains one of the keywords. Counts shown on the page come from the real catalogue.
 */
export const topics = [
  { slug: "computer-science", label: "Computer Science", emoji: "💻", keywords: ["computer science", "computing", "algorithm", "data structure", "programming"] },
  { slug: "artificial-intelligence", label: "Artificial Intelligence", emoji: "🤖", keywords: ["artificial intelligence", "machine learning", "deep learning", "neural network", " ai "] },
  { slug: "data-science", label: "Data Science", emoji: "📊", keywords: ["data science", "data literacy", "statistics", "data analysis", "analytics"] },
  { slug: "cybersecurity", label: "Cybersecurity", emoji: "🔐", keywords: ["cybersecurity", "cyber security", "security", "cryptography", "network security"] },
  { slug: "web-development", label: "Web Development", emoji: "🌐", keywords: ["web development", "javascript", "react", "html", "css", "frontend", "backend"] },
  { slug: "cloud-computing", label: "Cloud Computing", emoji: "☁️", keywords: ["cloud computing", "cloud", "aws", "azure", "devops"] },
  { slug: "software-engineering", label: "Software Engineering", emoji: "🛠️", keywords: ["software engineering", "software design", "testing", "spring boot", "java"] },
  { slug: "research-methods", label: "Research Methods", emoji: "🔎", keywords: ["research method", "scholarly communication", "open knowledge", "academic writing"] },
];

export function matchesTopic(item, topic) {
  const haystack = ` ${[item.subject, item.title, item.description, ...(item.topics || [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()} `;
  return topic.keywords.some((keyword) => haystack.includes(keyword));
}

/**
 * Featured Knowledge is curated MANUALLY by the project team: add the numeric id of a real
 * catalogue resource below to feature it. No editorial review is implied. Empty by default,
 * so nothing is featured until the team chooses resources.
 */
export const featuredContentIds = [];
