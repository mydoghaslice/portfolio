/* ------------------------------------------------------------------
   ALL THE WORDS ON THE SITE LIVE HERE.
   Edit this file, save, refresh. Two exceptions: the browser tab title
   and the search description are at the top of index.html.

   draft: true   shows a "Draft" badge and marks empty sections.
                 With false, empty sections hide themselves.
------------------------------------------------------------------- */
window.SITE = {
  draft: false,

  name: "Ajay",
  tagline: "Cyber and coding specialist. I build tools to see how things break.",

  about: [
    "I'm a cyber and coding specialist. I learn how something works by writing my own version of the tool: so far a port scanner, a packet inspector, a hash identifier and a header scanner.",
    "I also run Forus, a YouTube channel that explains cybersecurity to people just starting out."
  ],

  /* { name, issuer, date, detail, link: "https://..." }  (date, detail and link are optional) */
  certifications: [
    { name: "Intermediate Cyber Bootcamp", issuer: "AZ Cyber Initiative", date: "July 2026" },
    { name: "Computer Science & Engineering", issuer: "Global Online Academy (GOA)", detail: "Pathway certification. Courses in cybersecurity, Java and computational thinking." },
    { name: "Global Learning Certificate", issuer: "Global Online Academy (GOA)", detail: "Awarded for passing three GOA courses." },
    { name: "Odyssey Fellowship", issuer: "Odyssey", date: "February 2025", detail: "Year-long program with projects in design, finance, artificial intelligence and business." }
  ],

  contact: [
    { label: "ajaycarsan@gmail.com", url: "mailto:ajaycarsan@gmail.com" },
    { label: "GitHub", url: "https://github.com/mydoghaslice" },
    { label: "YouTube", url: "https://www.youtube.com/@forus4life" }
  ],

  /* Shown beside the lock once it opens */
  lock: {
    title: "One wrong pin and it stays shut",
    text: "The right key lifts all five pins to the same line, and only then does the lock turn. Computer security is full of checks like that. My tools look at them one at a time: open ports, weak headers, hashes and packets."
  },

  /* The large projects. Each one has its own interactive demo.
     Optional on any of them:  link: { label: "View on GitHub", url: "https://..." } */
  projects: {
    packets: {
      title: "Packet inspector",
      date: "July 2026",
      made: "Python, Scapy",
      text: "Captures raw packets, works out the protocol, addresses and ports, and prints each one. Filters narrow it to one protocol, host or port."
    },
    hash: {
      title: "HASHID",
      date: "July 2026",
      made: "Python, standard library only",
      text: "Paste a hash and it tells you what probably made it. It checks length, characters and prefix against 15 known types. This is the same logic, running in your browser.",
      link: { label: "View on GitHub", url: "https://github.com/mydoghaslice/HashIdentifier" }
    },
    headers: {
      title: "HTTP header scanner",
      date: "August 2026",
      made: "Python, Requests",
      text: "Requests a site and grades it on nine security headers: which ones are there, and whether their values are any good. Built to spot weak setups quickly during a pentest.",
      link: { label: "View on GitHub", url: "https://github.com/mydoghaslice/HTTP-Header-Scanner" }
    },
    ports: {
      title: "Port scanner",
      date: "March 2026",
      made: "Python sockets, threading",
      text: "Knocks on every port from 1 to 1024 at once, one thread each, and reports the ones that answer. I wrote it to learn how scanning works."
    },
    forus: {
      title: "Forus",
      made: "YouTube channel",
      text: "I explain cybersecurity for early learners, in animated videos and Shorts hosted by one hand-drawn character.",
      link: { label: "Visit the channel", url: "https://www.youtube.com/@forus4life" },
      videos: [
        { title: "What is Cybersecurity?", image: "assets/img/forus-intro.jpg", url: "https://www.youtube.com/watch?v=FQT_ghmz3i8" },
        { title: "Blue vs Red Teaming", image: "assets/img/forus-teams.jpg", url: "https://www.youtube.com/watch?v=VJvMx-9b_Rs" },
        { title: "Virtualization", image: "assets/img/forus-vm.jpg", url: "https://www.youtube.com/watch?v=0tUPMtIbSv0" },
        { title: "Welcome to the Channel", image: "assets/img/forus-welcome.jpg", url: "https://www.youtube.com/watch?v=y1uISn74b-8" }
      ]
    }
  },

  /* Smaller projects, shown as a list called "Also built". Hidden while empty.
     { title: "...", made: "Python", text: "...", url: "https://..." }  (url is optional) */
  more: [],

  toolkit: [
    { name: "Python", used: "Packet inspector, HASHID, HTTP header scanner, port scanner" },
    { name: "Java", used: "Computer Science II at Global Online Academy" }
  ]
};
