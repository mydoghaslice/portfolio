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
  tagline: "Cyber and coding specialist",

  about: [
    "I'm a cyber and coding specialist. I've developed my skills through projects and certifications. I run the Youtube channel Forus that does cybersecurity content as well.",
    "Other than this though I'm an IB student who is interested in anything related to tech and I love being active as I run, swim, and play sports."
  ],

  /* The photo beside the About text. "alt" describes it for people who can't see it.
     Delete the image path to hide it. */
  photo: {
    image: "assets/img/about.jpg",
    alt: "Smiling in the stands at a soccer match, wearing a black and light blue scarf"
  },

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
    title: "Application based learning",
    text: "The combination of knowledge from programs and certifications coupled with the application from projects help me learn skills that can translate well into the future."
  },

  /* The pulsing "in progress" note beside each count next to the lock.
     true shows "in progress", a number such as 2 shows "2 in progress", false hides it. */
  inProgress: { tools: true, videos: true, certificates: true },

  /* "New on Forus", just above "More to come". Delete the videos to hide it.
     Use short: true for a Short, so its picture is cropped to the tall middle part.
     Pictures come from YouTube: https://i.ytimg.com/vi/VIDEO_ID/maxresdefault.jpg */
  newVideos: {
    title: "New on Forus",
    text: "New videos were recently uploaded to Forus, my YouTube channel.",
    date: "December 2026",
    link: { label: "Visit the channel", url: "https://www.youtube.com/@forus4life" },
    videos: [
      { title: "How Information Travels on the Internet", image: "https://i.ytimg.com/vi/6a0w4eo4_Xo/maxresdefault.jpg", url: "https://www.youtube.com/watch?v=6a0w4eo4_Xo" },
      { title: "The Three Way Handshake", short: true, image: "https://i.ytimg.com/vi/IHWq8YoCOG4/maxresdefault.jpg", url: "https://www.youtube.com/shorts/IHWq8YoCOG4" },
      { title: "What is UDP?", short: true, image: "https://i.ytimg.com/vi/VUQR5l8Si4M/maxresdefault.jpg", url: "https://www.youtube.com/shorts/VUQR5l8Si4M" }
    ]
  },

  /* The section just above "Say hello". Delete the title to hide it. */
  next: {
    title: "More to come",
    text: "New projects, videos and certifications are in progress."
  },

  /* The large projects. Each one has its own interactive demo.
     Optional on any of them:  link: { label: "View on GitHub", url: "https://..." } */
  projects: {
    packets: {
      title: "Packet inspector",
      date: "July 2026",
      made: "Python, Scapy",
      text: "Captures raw packets, works out the protocol, addresses and ports, and prints each one. Filters narrow it to one protocol, host or port.",
      link: { label: "View on GitHub", url: "https://github.com/mydoghaslice/packet-inspector" }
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
      text: "Knocks on every port from 1 to 1024 at once, one thread each, and reports the ones that answer. I wrote it to learn how scanning works.",
      link: { label: "View on GitHub", url: "https://github.com/mydoghaslice/port-scanner" }
    },
    forus: {
      title: "Forus",
      made: "YouTube channel",
      text: "I explain cybersecurity for early learners, in animated videos and Shorts hosted by one hand-drawn character.",
      link: { label: "Visit the channel", url: "https://www.youtube.com/@forus4life" },
      videos: [
        { title: "How Information Travels on the Internet", image: "https://i.ytimg.com/vi/6a0w4eo4_Xo/maxresdefault.jpg", url: "https://www.youtube.com/watch?v=6a0w4eo4_Xo" },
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

  /* CTF writeups. The homepage shows the title, text and link; ctf-writeups.html shows the list.
     To add one: copy writeups/windows-jump.html, rename it, put your words in it,
     then add a line at the top of this list. Empty the list to hide the section.
     { title, platform, difficulty, date, text, url }  (text is optional) */
  writeups: {
    title: "CTF Writeups",
    text: "Notes from the capture the flag rooms I've worked through: what I tried, what failed and what got me in.",
    link: "Read the writeups",
    list: [
      { title: "Windows Jump", platform: "TryHackMe", difficulty: "Medium", date: "December 2026",
        text: "From credentials left on a public SMB share to SYSTEM, one Windows account at a time.",
        url: "writeups/windows-jump.html" }
    ]
  },

  toolkit: [
    { name: "Python", used: "Packet inspector, HASHID, HTTP header scanner, port scanner" },
    { name: "Java", used: "Computer Science II at Global Online Academy" }
  ]
};
