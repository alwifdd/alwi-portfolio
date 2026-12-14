// src/data/certificates.ts
export interface CertificateItem {
  id: number;
  name: string;
  issuer: string;
  collectionSlug: string;
  issueDate: string;
  image: string;
  credentialId?: string;
  credentialUrl?: string;
  skills?: string[];
  featuredInStack?: boolean;
}

export interface LocalCertificateCollectionMeta {
  slug: string;
  title: string;
  issuerLabel: string;
  description: string;
  providerLogo?: string;
  accentColor: string;
  issuerWebsite?: string;
  order: number;
}

export const certificateCollectionsMeta: LocalCertificateCollectionMeta[] = [
  {
    slug: "dicoding",
    title: "Dicoding Indonesia",
    issuerLabel: "Official Tech Academy",
    description:
      "Full-Stack Web Development, JavaScript, Node.js, Git, and Software Engineering curriculum completed during DBS Foundation Coding Camp.",
    providerLogo: "/images/companies/dicoding.png",
    accentColor: "#0284C7",
    issuerWebsite: "https://www.dicoding.com",
    order: 1,
  },
  {
    slug: "alibaba-cloud",
    title: "Alibaba Cloud Academy",
    issuerLabel: "Cloud & Infrastructure",
    description:
      "Alibaba Cloud Certified Associate (ACA) credential alongside specialized exams in ECS, VPC, Load Balancer, OSS, RDS, and MySQL.",
    providerLogo: "/images/companies/alibaba.png",
    accentColor: "#2563EB",
    issuerWebsite: "https://edu.alibabacloud.com",
    order: 2,
  },
  {
    slug: "gunadarma-mku",
    title: "Universitas Gunadarma (MKU & DGX)",
    issuerLabel: "Academic & Research",
    description:
      "Academic recognition as an Advanced Practicum Assistant (NVIDIA DGX) and Focus Group Discussion Speaker on machine learning optimization.",
    providerLogo: "/images/companies/praktikum.png",
    accentColor: "#0EA5E9",
    order: 3,
  },
  {
    slug: "google-komdigi-tbi",
    title: "Google Developer, Komdigi & TBI",
    issuerLabel: "Programs & Microcredentials",
    description:
      "National digital talent microcredentials, APAC Google Developer Challenge participation, and professional business English certification.",
    accentColor: "#06B6D4",
    order: 4,
  },
  {
    slug: "vocational-industry",
    title: "Vocational & Industry Foundations",
    issuerLabel: "Early Career & LSP",
    description:
      "LSP MikroTik network competency certification and early industry internship completion credentials.",
    providerLogo: "/images/companies/yoisoweb-logo.png",
    accentColor: "#3B82F6",
    order: 5,
  },
];

export const certificates: CertificateItem[] = [
  // Dicoding Indonesia (11 certificates)
  {
    id: 1,
    name: "DBS Foundation Coding Camp Graduate — Full-Stack Web Developer",
    issuer: "Dicoding Indonesia",
    collectionSlug: "dicoding",
    issueDate: "Jul 2025",
    image: "/images/certificates/Graduate.png",
    skills: ["Full-Stack Web", "Machine Learning Capstone"],
    featuredInStack: true,
  },
  {
    id: 2,
    name: "Intermediate Web Development",
    issuer: "Dicoding Indonesia",
    collectionSlug: "dicoding",
    issueDate: "Jun 2025",
    image: "/images/certificates/d8.png",
    credentialId: "07Z6JK4O2XQR",
    credentialUrl: "https://www.dicoding.com/certificates/07Z6JK4O2XQR",
    skills: ["PWA", "Web APIs", "Accessibility"],
    featuredInStack: true,
  },
  {
    id: 3,
    name: "Back-End Development with JavaScript",
    issuer: "Dicoding Indonesia",
    collectionSlug: "dicoding",
    issueDate: "May 2025",
    image: "/images/certificates/d9.png",
    credentialId: "EYX4GWK45ZDL",
    credentialUrl: "https://www.dicoding.com/certificates/EYX4GWK45ZDL",
    skills: ["Node.js", "REST API"],
    featuredInStack: true,
  },
  {
    id: 4,
    name: "Fundamental Front-End Web Development",
    issuer: "Dicoding Indonesia",
    collectionSlug: "dicoding",
    issueDate: "Apr 2025",
    image: "/images/certificates/d7.png",
    credentialId: "4EXGV2J7DXRL",
    credentialUrl: "https://www.dicoding.com/certificates/4EXGV2J7DXRL",
    skills: ["Web Components", "Async API"],
  },
  {
    id: 5,
    name: "Build Front-End Web for Beginners",
    issuer: "Dicoding Indonesia",
    collectionSlug: "dicoding",
    issueDate: "Mar 2025",
    image: "/images/certificates/d6.png",
    credentialId: "07Z63M5YYZQR",
    credentialUrl: "https://www.dicoding.com/certificates/07Z63M5YYZQR",
    skills: ["DOM Manipulation", "Web Storage"],
  },
  {
    id: 6,
    name: "Basic JavaScript Programming",
    issuer: "Dicoding Indonesia",
    collectionSlug: "dicoding",
    issueDate: "Mar 2025",
    image: "/images/certificates/d5.png",
    credentialId: "07Z63QED2ZQR",
    credentialUrl: "https://www.dicoding.com/certificates/07Z63QED2ZQR",
    skills: ["JavaScript", "ES6+"],
  },
  {
    id: 7,
    name: "Basic Web Programming",
    issuer: "Dicoding Indonesia",
    collectionSlug: "dicoding",
    issueDate: "Feb 2025",
    image: "/images/certificates/d4.png",
    credentialId: "NVP75NO3WXR0",
    credentialUrl: "https://www.dicoding.com/certificates/NVP75NO3WXR0",
    skills: ["HTML5", "CSS3", "Responsive Layout"],
  },
  {
    id: 8,
    name: "Basic Git and GitHub",
    issuer: "Dicoding Indonesia",
    collectionSlug: "dicoding",
    issueDate: "Feb 2025",
    image: "/images/certificates/d3.png",
    credentialId: "53XEDOY3VPRN",
    credentialUrl: "https://www.dicoding.com/certificates/53XEDOY3VPRN",
    skills: ["Git", "GitHub"],
  },
  {
    id: 9,
    name: "Programming Logic 101",
    issuer: "Dicoding Indonesia",
    collectionSlug: "dicoding",
    issueDate: "Feb 2025",
    image: "/images/certificates/d2.png",
    credentialId: "98XWEL270XM3",
    credentialUrl: "https://www.dicoding.com/certificates/98XWEL270XM3",
    skills: ["Programming Logic"],
  },
  {
    id: 10,
    name: "Basic Programming for Software Developers",
    issuer: "Dicoding Indonesia",
    collectionSlug: "dicoding",
    issueDate: "Feb 2025",
    image: "/images/certificates/d1.png",
    credentialId: "JMZVE3D73PN9",
    credentialUrl: "https://www.dicoding.com/certificates/JMZVE3D73PN9",
    skills: ["Software Fundamentals"],
  },
  {
    id: 11,
    name: "Financial Literacy 101",
    issuer: "Dicoding Indonesia",
    collectionSlug: "dicoding",
    issueDate: "Apr 2025",
    image: "/images/certificates/d10.png",
    credentialId: "1OP82OJJVPQK",
    credentialUrl: "https://www.dicoding.com/certificates/1OP82OJJVPQK",
  },

  // Alibaba Cloud Academy (14 certificates)
  {
    id: 12,
    name: "Alibaba Cloud Certified Associate (ACA) — Cloud Computing",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Nov 2024",
    image: "/images/certificates/Alibaba.png",
    credentialId: "IACA01241100176713L",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=IACA01241100176713L",
    skills: ["Cloud Architecture", "ECS", "OSS", "RDS", "VPC"],
    featuredInStack: true,
  },
  {
    id: 13,
    name: "Handle Large Traffic with Load Balancer (Exam)",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Sep 2024",
    image: "/images/certificates/hlc.jpg",
    credentialId: "ACFC06240900146770",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFC06240900146770",
    featuredInStack: true,
  },
  {
    id: 14,
    name: "Internetworking with VPC (Exam)",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Sep 2024",
    image: "/images/certificates/vpc.jpg",
    credentialId: "ACFC20240900136780",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFC20240900136780",
    featuredInStack: true,
  },
  {
    id: 15,
    name: "Alibaba Cloud Network Solution (Exam)",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Sep 2024",
    image: "/images/certificates/acn.jpg",
    credentialId: "ACFC51240900136767",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFC51240900136767",
  },
  {
    id: 16,
    name: "Network Series Courses",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Sep 2024",
    image: "/images/certificates/network.jpg",
    credentialId: "ACFW237240900136763",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFW237240900136763",
  },
  {
    id: 17,
    name: "Operate and Manage a Relational Database on the Cloud (Exam)",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Sep 2024",
    image: "/images/certificates/omr.jpg",
    credentialId: "ACFC04240900136725",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFC04240900136725",
  },
  {
    id: 18,
    name: "Manage and Operate MySQL Database",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Sep 2024",
    image: "/images/certificates/mom.jpg",
    credentialId: "ACFW238240900136722",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFW238240900136722",
  },
  {
    id: 19,
    name: "Process Images in OSS by Using IMG",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Sep 2024",
    image: "/images/certificates/pio.png",
    credentialId: "ACFW336241000165583",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFW336241000165583",
  },
  {
    id: 20,
    name: "OSS Fundamentals",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Sep 2024",
    image: "/images/certificates/ossfund.png",
    credentialId: "ACFW266241000165589",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFW266241000165589",
  },
  {
    id: 21,
    name: "Operate and Manage a Cloud Server (Exam)",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Aug 2024",
    image: "/images/certificates/cloudserver.jpg",
    credentialId: "ACFC03240800132621",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFC03240800132621",
  },
  {
    id: 22,
    name: "Using ECS to Construct a Dynamic Website (Exam)",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Aug 2024",
    image: "/images/certificates/ecsweb.png",
    credentialId: "ACFW125202410300002349",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFW125202410300002349",
  },
  {
    id: 23,
    name: "Operate and Manage Object Storage on the Cloud (Exam)",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Aug 2024",
    image: "/images/certificates/objectstorage.jpg",
    credentialId: "ACFC05240800134378",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFC05240800134378",
  },
  {
    id: 24,
    name: "Using OSS to Publish a Static Website",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Aug 2024",
    image: "/images/certificates/oss.jpg",
    credentialId: "ACFW240240800134379",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFW240240800134379",
  },
  {
    id: 25,
    name: "MySQL for Beginners — Basic Queries",
    issuer: "Alibaba Cloud",
    collectionSlug: "alibaba-cloud",
    issueDate: "Aug 2024",
    image: "/images/certificates/alisql.jpg",
    credentialId: "ACFW239240800134380",
    credentialUrl:
      "https://edu.alibabacloud.com/clouder/Certificate/search?type=1&num=ACFW239240800134380",
  },

  // Universitas Gunadarma MKU & DGX (2 certificates)
  {
    id: 26,
    name: "Focus Group Discussion (FGD) Speaker — Advanced Practicum DGX",
    issuer: "Mata Kuliah Unggulan Gunadarma",
    collectionSlug: "gunadarma-mku",
    issueDate: "Apr 2025",
    image: "/images/certificates/narsum.png",
    featuredInStack: true,
  },
  {
    id: 27,
    name: "Advanced Practicum Assistant — Mata Kuliah Unggulan Gunadarma",
    issuer: "Mata Kuliah Unggulan Gunadarma",
    collectionSlug: "gunadarma-mku",
    issueDate: "Dec 2024",
    image: "/images/certificates/Asisten.png",
    featuredInStack: true,
  },

  // Google Developer, Komdigi & TBI (3 certificates)
  {
    id: 28,
    name: "English for Business Communication",
    issuer: "TBI Bandung",
    collectionSlug: "google-komdigi-tbi",
    issueDate: "Jul 2025",
    image: "/images/certificates/english.png",
    featuredInStack: true,
  },
  {
    id: 29,
    name: "APAC Google Developer Challenge 2025",
    issuer: "Google Developer",
    collectionSlug: "google-komdigi-tbi",
    issueDate: "Jun 2025",
    image: "/images/certificates/h2s.png",
    featuredInStack: true,
  },
  {
    id: 30,
    name: "Digital Talent Microcredential",
    issuer: "Komdigi",
    collectionSlug: "google-komdigi-tbi",
    issueDate: "Aug 2024",
    image: "/images/certificates/komdigi.png",
    featuredInStack: true,
  },

  // Vocational & Industry Foundations (3 certificates)
  {
    id: 31,
    name: "LSP MikroTik Network Competency Certification",
    issuer: "SMKN 1 Nganjuk",
    collectionSlug: "vocational-industry",
    issueDate: "Apr 2021",
    image: "/images/certificates/lsp.png",
    featuredInStack: true,
  },
  {
    id: 32,
    name: "Industry Internship Certificate — Yoiso Web",
    issuer: "Yoiso Web",
    collectionSlug: "vocational-industry",
    issueDate: "Jan–Jun 2021",
    image: "/images/certificates/yoiso.png",
    featuredInStack: true,
  },
  {
    id: 33,
    name: "Industry Internship Certificate — Miji-Miji Food",
    issuer: "Miji-Miji Food",
    collectionSlug: "vocational-industry",
    issueDate: "Jun–Dec 2021",
    image: "/images/certificates/miji.png",
    featuredInStack: true,
  },
];
