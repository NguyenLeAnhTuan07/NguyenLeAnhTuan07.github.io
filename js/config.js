/* ═══════════════════════════════════════════════
   NỘI DUNG TRANG WEB: chỉ cần sửa file này.
   Thêm / bớt phần tử trong các mảng, giao diện tự cập nhật.
═══════════════════════════════════════════════ */
const CONFIG = {
  profile: {
    name: "Nguyễn Lê Anh Tuấn",
    location: "Hanoi University of Civil Engineering (HUCE)",
    typedSubTexts: [
      "Information Security Student.",
      "Cryptography Researcher.",
      "AI Security Enthusiast.",
      "Building systems from scratch."
    ],
    about: [
      "Hello! I am an Information Security student with a strong passion for cryptography, secure system design, and AI technologies.",
      "I love building systems from scratch to deeply understand their mathematical foundations and underlying architectures."
    ]
  },

  skills: ["Pwn", "LaTeX", "C / C++", "Assembly", "Python", "AI & xAI", "Cryptography", "Malware Analysis"],

  publications: [
    {
      title: "IoT Malware Detection Using a Layered Architecture and Machine Learning",
      conference: "RET 2026 - International Conference on Research in Engineering and Technology",
      desc: "Proposed a layered architecture that decomposes classification into multiple stages, combining LightGBM and XGBoost with tier-specific feature engineering to improve detection of both dominant and minority classes.",
      links: [{ text: "View PDF", url: "https://ret.tvu.edu.vn/static/media/paper2026/34.pdf" }]
    }
    /* Thêm bài báo mới vào đây */
  ],

  certifications: [
    { title: "Certified Cybersecurity Educator Professional", issuer: "Red Team Leaders", year: "2024", link: "https://courses.redteamleaders.com/exam-completion/888c5ba3f8df323e" }
    /* Thêm chứng chỉ mới vào đây */
  ],

  /* demo: "sha" | "knn" | "otp", hoặc bỏ trống nếu nhóm không có demo */
  projectCategories: [
    {
      categoryName: "Cryptography & Security",
      demo: "sha",
      items: [
        { title: "Data Encryption Standard", desc: "This project contains a simple DES implementation created for study purposes only. It is not intended for real-world security use.", link: "https://github.com/NguyenLeAnhTuan07/des-for-learning" },
        { title: "SHA Family From Scratch", desc: "This project contains manual implementations of several cryptographic hash functions.", link: "https://github.com/NguyenLeAnhTuan07/sha-family-from-scratch" },
        { title: "Identity-Based EdDSA", desc: "Identity-Based EdDSA (IB-EdDSA) digital signature implementation for learning and study.", link: "https://github.com/NguyenLeAnhTuan07/ib-eddsa-signature" },
        { title: "Tuan-Pwn-Rev-Archive", desc: "Archive of Pwnable and Reverse Engineering challenges and solutions.", link: "https://github.com/NguyenLeAnhTuan07/Tuan-Pwn-Rev-Archive" }
      ]
    },
    {
      categoryName: "Machine Learning & AI",
      demo: "knn",
      items: [
        { title: "VisionMouse", desc: "A zero-latency, multi-threaded AI gesture control system for OS navigation. Built with MediaPipe and Pynput.", link: "https://github.com/NguyenLeAnhTuan07/VisionMouse" },
        { title: "KNN-Cosine-Minkowski", desc: "A custom KNN implementation from scratch supporting Cosine & Minkowski metrics with Robust Scaling.", link: "https://github.com/NguyenLeAnhTuan07/KNN-Cosine-Minkowski-Scratch" },
        { title: "Logistic Regression", desc: "Educational implementation of Logistic Regression from scratch using Gradient Descent.", link: "https://github.com/NguyenLeAnhTuan07/logistic-regression-model" },
        { title: "Linear Regression", desc: "A from-scratch implementation of Linear Regression in Python without using machine learning libraries.", link: "https://github.com/NguyenLeAnhTuan07/linear-regression-model" },
        { title: "AI Data Collection System", desc: "A modular data acquisition infrastructure for AI training and data-driven systems.", link: "https://github.com/NguyenLeAnhTuan07/ai-data-collection-system" }
      ]
    },
    {
      categoryName: "Applications & Tools",
      demo: "otp",
      items: [
        { title: "LexFlow", desc: "LexFlow is a simple desktop application for learning English vocabulary efficiently.", link: "https://github.com/NguyenLeAnhTuan07/LexFlow" },
        { title: "Python OTP Demo", desc: "Educational implementation of HOTP and TOTP in Python with time-based rotation and verification logic.", link: "https://github.com/NguyenLeAnhTuan07/python-otp-demo" }
      ]
    }
  ],

  email: "tuan.nlaforwork@gmail.com",
  contacts: [
    { label: "GitHub",   icon: "fa-github",   url: "https://github.com/NguyenLeAnhTuan07" },
    { label: "Facebook", icon: "fa-facebook", url: "https://www.facebook.com/whoknowsnight" },
    { label: "TikTok",   icon: "fa-tiktok",   url: "https://www.tiktok.com/@nguyenexlee" }
  ]
};
