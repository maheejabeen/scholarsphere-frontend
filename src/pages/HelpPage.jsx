import { Link } from "react-router-dom";
import { PageHeader } from "../components/StateBlocks.jsx";

// Every answer describes how the current version actually behaves.
const faqs = [
  {
    group: "Account",
    items: [
      {
        q: "How do I create an account?",
        a: "Choose Register, then enter your name, email address and a password with at least 8 characters including a number. Every new account is a regular account on the FREE plan.",
      },
      {
        q: "How do I sign in, and why am I signed out after refreshing?",
        a: "Choose Sign In and enter your email and password. Your sign-in is kept only in the open browser tab, never saved to disk, so refreshing or closing the page signs you out. This is a deliberate security choice.",
      },
      {
        q: "What does Sign Out do?",
        a: "Sign Out removes your sign-in from this browser straight away. The sign-in token itself stays valid on the server until it expires (24 hours after you signed in), so always sign out on shared computers and close the tab.",
      },
      {
        q: "I was sent back to the Sign In page. Why?",
        a: "Pages with personal data (dashboard, bookmarks, reading history) and the Digital Library need you to be signed in. If your sign-in expires, you are asked to sign in again and then returned to the page you wanted.",
      },
    ],
  },
  {
    group: "Finding resources",
    items: [
      {
        q: "How do I find resources?",
        a: "Use the Digital Library to search by title, author or subject and filter by type and access tier. Explore Topics, Recently Added and Popular offer other ways in.",
      },
      {
        q: "What are “UI PREVIEW” cards?",
        a: "They are labelled demonstration samples that show the layout. They are not real publications. Real resources come from the ScholarSphere content service and are marked “CONTENT API”.",
      },
      {
        q: "What is on a resource's details page?",
        a: "Its type, author, subject, description, the date it was added (when recorded) and whether you may access it. Information that has not been provided is shown as “Not provided”.",
      },
    ],
  },
  {
    group: "Access and plans",
    items: [
      {
        q: "What is the difference between FREE and PREMIUM?",
        a: "FREE lets you open resources marked Free. PREMIUM also lets you open resources marked Premium while it is active. See Membership & Benefits.",
      },
      {
        q: "How do I get PREMIUM?",
        a: "Only an administrator can grant PREMIUM, for a set number of days. There is no online payment and no self-upgrade.",
      },
      {
        q: "Can I read or download PDFs?",
        a: "Not yet. The server checks your access before a resource opens, but no full-text files or PDFs are attached to resources in this version. You see the resource's details instead.",
      },
    ],
  },
  {
    group: "My Learning",
    items: [
      {
        q: "How do bookmarks work?",
        a: "Open a resource's details page and choose Bookmark. Bookmarks are saved on the server for your account only, and you can remove them from My Bookmarks.",
      },
      {
        q: "What appears in Reading History?",
        a: "Each time you choose Open resource on a resource you are allowed to access, one entry is recorded with the date and time. Only you can see your history. Reading progress is not tracked.",
      },
      {
        q: "How is Popular calculated?",
        a: "By counting how many times each resource was opened across all readers. Only totals are shown, never who opened what.",
      },
    ],
  },
];

export default function HelpPage() {
  return (
    <div className="help-page">
      <PageHeader
        eyebrow="Help Center"
        title="Help Center & FAQs"
        description="Answers about accounts, finding resources, access, plans and your learning tools."
      />
      <section className="page-container page-section">
        {faqs.map((group) => (
          <div className="faq-group" key={group.group}>
            <h2 className="section-title">{group.group}</h2>
            {group.items.map((item) => (
              <details className="faq-item" key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        ))}

        <div className="info-panel">
          <h2>Contact</h2>
          <p>
            No verified contact method is available for this academic project yet, so there is no support email or
            phone number to show.
          </p>
          <p>
            Learn more about the project on <Link className="text-link" to="/platform">Our Mission &amp; Platform</Link>{" "}
            and <Link className="text-link" to="/about">About Us</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}
