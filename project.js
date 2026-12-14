const params = new URLSearchParams(window.location.search);
const requestedProject = params.get("project") || "geo";
const projects = Object.fromEntries(window.portfolioContent.projects.map((project) => [project.id, project]));
const project = projects[requestedProject] || projects.geo;
const contentItems = project.content;
const textItems = contentItems.filter((item) => item.type === "text");
const processHeadingItem = contentItems.find((item) => item.type === "text" && /^How (I|we) approached the project$/i.test(item.text));
const finalSolutionHeadingIndex = contentItems.findIndex((item) => item.type === "text" && item.text.trim().toLowerCase() === "the final solution");
const lessonsHeadingIndex = contentItems.findIndex((item) => item.type === "text" && item.text.trim().toLowerCase() === "design lessons learned");

document.title = `${project.title} — Sarah Drake Allred`;
document.querySelector("#projectKicker").textContent = project.kicker;
document.querySelector("#projectTitle").textContent = project.title;
document.querySelector("#projectSubtitle").textContent = project.subtitle;
document.querySelector("#projectLede").textContent = textItems[0].text;
document.querySelector("#projectProcessHeading").textContent = processHeadingItem?.text || "How I approached the project";

const projectIntroVisuals = {
  geo: {
    src: "assets/web/geo-course-hero.png",
    alt: "BYU-Pathway Worldwide employee onboarding course showing a diverse group of students"
  },
  field: {
    src: "assets/web/kenya-uganda-hero.jpg",
    alt: "Field research interview in Uganda during the Kenya and Uganda experiential learning project"
  },
  argossey: {
    src: "assets/web/argossey-hero.png",
    alt: "Argossey classroom learning experience with a teacher supporting a student"
  },
  pc: {
    src: "assets/web/pc102-hero.png",
    alt: "PC102 project schedule and Know, Do, Become framework"
  },
  uos: {
    src: "assets/web/image34.jpg",
    alt: "Utah Online School redesigned calendar page"
  },
  mentor: {
    src: "assets/web/mentor-launchpad-dashboard.png",
    alt: "Mentor Launchpad dashboard showing saved progress through the three onboarding modules"
  }
};
const hasStandaloneHero = Boolean(projectIntroVisuals[project.id]);
const projectIntroVisual = document.querySelector("#projectIntroVisual");
const projectIntroVisualLink = document.querySelector("#projectIntroVisualLink");
const projectIntroImage = document.querySelector("#projectIntroImage");
const introVisual = projectIntroVisuals[project.id] || contentItems.find((item) => item.type === "image");
if (introVisual) {
  projectIntroVisualLink.href = introVisual.src;
  projectIntroVisualLink.setAttribute("aria-label", `Enlarge ${introVisual.alt}`);
  projectIntroImage.src = introVisual.src;
  projectIntroImage.alt = introVisual.alt;
  projectIntroVisual.hidden = false;
}

function textForLabel(label) {
  const item = textItems.find((entry) => entry.text.startsWith(`${label}:`));
  return item ? item.text.slice(label.length + 1).trim() : "";
}

document.querySelector("#projectProblem").textContent = textForLabel("The problem");
document.querySelector("#projectSolution").textContent = textForLabel("The solution");
document.querySelector("#projectRole").textContent = textForLabel("My role");
document.querySelector("#projectSkills").textContent = textForLabel("Skills demonstrated");

const processStart = contentItems.indexOf(processHeadingItem);
const processEndCandidates = [finalSolutionHeadingIndex, lessonsHeadingIndex].filter((index) => index >= 0);
const processEnd = processEndCandidates.length ? Math.min(...processEndCandidates) : contentItems.length;
const processItems = processStart >= 0 ? contentItems.slice(processStart + 1, processEnd) : contentItems;
const slides = [];
let pendingStory = "";

function splitProcessText(text, fallback) {
  const separator = text.indexOf(":");
  if (separator > 0) {
    return {
      heading: text.slice(0, separator).trim(),
      story: text.slice(separator + 1).trim()
    };
  }

  return { heading: "", story: text || fallback };
}

processItems.forEach((item) => {
  if (hasStandaloneHero && item.type === "image" && introVisual && item.src === introVisual.src) {
    pendingStory = "";
    return;
  }

  if (item.type === "image" || item.type === "video") {
    const processText = splitProcessText(pendingStory, item.caption);
    slides.push({ ...item, ...processText });
    pendingStory = "";
  } else if (item.type === "text") {
    pendingStory = item.text;
  }
});

const lightboxItems = [
  ...slides
    .filter((item) => item.type === "image")
    .map((item) => ({ src: item.src, alt: item.alt }))
];

window.projectLightboxItems = lightboxItems;

const image = document.querySelector("#projectCarouselImage");
const imageLink = document.querySelector("#projectCarouselLink");
const videoFrame = document.querySelector("#projectVideoFrame");
const video = document.querySelector("#projectCarouselVideo");
const stepHeading = document.querySelector("#projectStepHeading");
const caption = document.querySelector("#projectCarouselCaption");
const count = document.querySelector("#projectCarouselCount");
let currentIndex = 0;

function renderSlide(nextIndex) {
  if (!slides.length) {
    document.querySelector("#projectProcessCarousel").hidden = true;
    stepHeading.hidden = true;
    const processText = document.querySelector("#projectProcessText");
    const textItems = processItems.filter((item) => item.type === "text");
    processText.hidden = false;
    textItems.forEach((item) => {
      const paragraph = document.createElement("p");
      const separator = item.text.indexOf(":");
      if (separator > 0) {
        const lead = document.createElement("strong");
        lead.textContent = item.text.slice(0, separator + 1);
        paragraph.append(lead, document.createTextNode(item.text.slice(separator + 1)));
      } else {
        paragraph.textContent = item.text;
      }
      processText.appendChild(paragraph);
    });
    return;
  }
  document.querySelector("#projectProcessCarousel").hidden = false;
  currentIndex = (nextIndex + slides.length) % slides.length;
  const current = slides[currentIndex];
  const isVideo = current.type === "video";
  imageLink.hidden = isVideo;
  videoFrame.hidden = !isVideo;

  if (isVideo) {
    video.src = current.src;
    video.title = current.alt;
  } else {
    const displaySrc = current.src.endsWith(".jpg")
      ? current.src.replace("assets/web/", "assets/web/display/")
      : current.src;
    image.src = displaySrc;
    image.alt = current.alt;
    imageLink.href = current.src;
    imageLink.setAttribute("aria-label", `Enlarge ${current.alt}`);
    imageLink.dataset.lightboxIndex = String(lightboxItems.findIndex((item) => item.src === current.src));
    video.src = "about:blank";
  }

  stepHeading.textContent = current.heading;
  stepHeading.hidden = !current.heading;
  caption.textContent = current.story;
  count.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
}

window.setProjectSlideBySource = (source) => {
  const slideIndex = slides.findIndex((item) => item.type === "image" && item.src === source);
  if (slideIndex >= 0) renderSlide(slideIndex);
};

document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => {
    renderSlide(currentIndex + (button.dataset.direction === "next" ? 1 : -1));
  });
});

renderSlide(0);

function renderExtendedSections() {
  const finalSolution = document.querySelector("#projectFinalSolution");
  const finalSolutionText = document.querySelector("#projectFinalSolutionText");
  const finalSolutionLink = document.querySelector("#projectFinalSolutionLink");
  const lessons = document.querySelector("#projectLessons");
  const lessonsList = document.querySelector("#projectLessonsList");

  const finalSolutionItems = finalSolutionHeadingIndex >= 0
    ? contentItems.slice(finalSolutionHeadingIndex + 1, lessonsHeadingIndex >= 0 ? lessonsHeadingIndex : contentItems.length)
    : [];
  const finalSolutionParagraphs = finalSolutionItems.filter((item) => item.type === "text");
  const finalSolutionLinkItem = finalSolutionItems.find((item) => item.type === "link");

  if (finalSolutionParagraphs.length || finalSolutionLinkItem) {
    finalSolution.hidden = false;
    finalSolutionParagraphs.forEach((item) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = item.text;
      finalSolutionText.appendChild(paragraph);
    });
    if (finalSolutionLinkItem) {
      finalSolutionLink.hidden = false;
      finalSolutionLink.href = finalSolutionLinkItem.href;
      finalSolutionLink.textContent = `${finalSolutionLinkItem.label} ↗`;
    }
  }

  const lessonItems = lessonsHeadingIndex >= 0
    ? contentItems.slice(lessonsHeadingIndex + 1).filter((item) => item.type === "text")
    : [];

  if (lessonItems.length) {
    lessons.hidden = false;
    lessonItems.forEach((item) => {
      const paragraph = document.createElement("p");
      paragraph.className = "project-lesson";
      const firstPeriod = item.text.indexOf(".");
      if (firstPeriod > -1) {
        const lead = document.createElement("strong");
        lead.textContent = item.text.slice(0, firstPeriod + 1);
        paragraph.append(lead, document.createTextNode(item.text.slice(firstPeriod + 1)));
      } else {
        paragraph.textContent = item.text;
      }
      lessonsList.appendChild(paragraph);
    });
  }
}

renderExtendedSections();
