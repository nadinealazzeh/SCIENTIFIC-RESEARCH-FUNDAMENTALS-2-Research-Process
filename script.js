const body = document.body;
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");
const menuBtn = document.getElementById("menuBtn");
const closeBtn = document.getElementById("closeBtn");
const themeBtn = document.getElementById("themeBtn");
const navLinks = [...document.querySelectorAll("#navLinks a")];
const sections = [...document.querySelectorAll("main section[id]")];
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

function toggleMenu(open) {
  sidebar.classList.toggle("open", open);
  overlay.classList.toggle("show", open);
}

menuBtn.addEventListener("click", () => toggleMenu(true));
closeBtn.addEventListener("click", () => toggleMenu(false));
overlay.addEventListener("click", () => toggleMenu(false));

navLinks.forEach((link) => {
  link.addEventListener("click", () => toggleMenu(false));
});

themeBtn.addEventListener("click", () => {
  body.classList.toggle("dark");
  localStorage.setItem(
    "chapter2Theme",
    body.classList.contains("dark") ? "dark" : "light"
  );
});

if (localStorage.getItem("chapter2Theme") === "dark") {
  body.classList.add("dark");
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${entry.target.id}`
          );
        });
      }
    });
  },
  { rootMargin: "-25% 0px -65% 0px" }
);

sections.forEach((section) => observer.observe(section));

window.addEventListener("scroll", () => {
  const root = document.documentElement;
  const maxScroll = root.scrollHeight - root.clientHeight;
  const progress = maxScroll > 0
    ? Math.round((root.scrollTop / maxScroll) * 100)
    : 0;

  progressBar.style.width = `${progress}%`;
  progressText.textContent = `${progress}%`;
});

document.querySelectorAll(".tab").forEach((button) => {
  button.addEventListener("click", () => {
    const tabGroup = button.closest(".section");

    tabGroup.querySelectorAll(".tab").forEach((item) => {
      item.classList.remove("active");
    });

    tabGroup.querySelectorAll(".tab-content").forEach((content) => {
      content.classList.remove("active");
    });

    button.classList.add("active");
    document.getElementById(button.dataset.tab).classList.add("active");
  });
});

document.querySelectorAll(".flashcard").forEach((card) => {
  card.addEventListener("click", () => card.classList.toggle("open"));
});

const searchDialog = document.getElementById("searchDialog");
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");

document.getElementById("openSearch").addEventListener("click", () => {
  searchDialog.showModal();
  setTimeout(() => searchInput.focus(), 50);
});

const searchableSections = sections.map((section) => ({
  id: section.id,
  title: section.querySelector("h2")?.textContent || "نظرة عامة",
  text: section.innerText.replace(/\s+/g, " ")
}));

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();

  if (!query) {
    searchResults.innerHTML = "<p>ابدأ بالكتابة لعرض النتائج.</p>";
    return;
  }

  const matches = searchableSections.filter((item) =>
    item.text.toLowerCase().includes(query)
  );

  searchResults.innerHTML = matches.length
    ? matches
        .map(
          (item) => `
            <a href="#${item.id}" data-search-link>
              <strong>${item.title}</strong>
              <small>انتقل إلى هذا القسم</small>
            </a>
          `
        )
        .join("")
    : "<p>لا توجد نتائج مطابقة.</p>";

  searchResults.querySelectorAll("[data-search-link]").forEach((link) => {
    link.addEventListener("click", () => searchDialog.close());
  });
});

const quizDialog = document.getElementById("quizDialog");
const quizContainer = document.getElementById("quizContainer");

const questions = [
  {
    q: "أي عنصر يمثل المجال الواسع للدراسة؟",
    a: ["Research Problem", "Research Topic", "Research Question"],
    c: 1
  },
  {
    q: "ما قاعدة أهداف البحث الجيدة؟",
    a: ["FINER", "SMART", "SWOT"],
    c: 1
  },
  {
    q: "أي متغير يفسر كيف أو لماذا يحدث التأثير؟",
    a: ["Moderating Variable", "Mediating Variable", "Control Variable"],
    c: 1
  },
  {
    q: "ماذا تعني H₀؟",
    a: ["توجد علاقة", "لا توجد علاقة أو تأثير", "العلاقة إيجابية"],
    c: 1
  },
  {
    q: "أي مما يلي من صفات الفرضية الجيدة؟",
    a: ["الغموض", "عدم القابلية للاختبار", "Specific, Clear, Testable"],
    c: 2
  },
  {
    q: "ما وظيفة Moderating Variable؟",
    a: [
      "تغيير قوة أو اتجاه العلاقة",
      "تفسير كيفية حدوث التأثير",
      "تمثيل النتيجة"
    ],
    c: 0
  }
];

function renderQuiz() {
  quizContainer.innerHTML =
    questions
      .map(
        (item, index) => `
          <div class="quiz-question">
            <strong>${index + 1}. ${item.q}</strong>
            ${item.a
              .map(
                (answer, answerIndex) => `
                  <label>
                    <input
                      type="radio"
                      name="q${index}"
                      value="${answerIndex}"
                    />
                    <bdi>${answer}</bdi>
                  </label>
                `
              )
              .join("")}
          </div>
        `
      )
      .join("") +
    '<button class="primary-btn" id="submitQuiz" style="margin-top:18px">عرض النتيجة</button>';

  document.getElementById("submitQuiz").addEventListener("click", (event) => {
    let score = 0;

    questions.forEach((item, index) => {
      const selected = document.querySelector(
        `input[name="q${index}"]:checked`
      );

      if (selected && Number(selected.value) === item.c) {
        score += 1;
      }
    });

    quizContainer.insertAdjacentHTML(
      "beforeend",
      `<div class="quiz-score">نتيجتك: ${score} من ${questions.length}</div>`
    );

    event.currentTarget.disabled = true;
  });
}

document.getElementById("quizBtn").addEventListener("click", () => {
  renderQuiz();
  quizDialog.showModal();
});
