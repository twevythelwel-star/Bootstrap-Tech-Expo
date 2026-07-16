// website helper functions for the registration form and topic popups
var form = document.getElementById("registrationForm");
var nameField = document.getElementById("fullName");
var emailField = document.getElementById("email");
var passField = document.getElementById("password");
var commentsField = document.getElementById("comments");
var termsField = document.getElementById("terms");

var submitBtn = document.getElementById("submitBtn");
var progressBar = document.getElementById("progressBar");
var welcomeBox = document.getElementById("welcome");
var strengthBadge = document.getElementById("strength");
var charCounter = document.getElementById("charCount");
var toastEl = document.getElementById("successToast");
var toast = new bootstrap.Toast(toastEl, { delay: 3000 });
var counters = document.querySelectorAll(".counter");
var attendeeCounter = document.getElementById("attendeeCounter");

var totalAttendees = 5000;

// topic info for the "view more" popups
var topics = {
  ai: {
    title: "Artificial Intelligence",
    img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900&q=80",
    desc: "Dive deep into how AI is transforming industries from healthcare to finance. Explore real-world applications, ethical considerations, and the future of machine intelligence.",
    bullets: [
      "Generative AI and large language models in production",
      "Computer vision breakthroughs in manufacturing",
      "AI ethics, bias mitigation, and responsible deployment",
      "Hands-on workshops with industry-leading frameworks"
    ],
    people: ["Dr. Amara Chen", "Prof. Kwame Osei", "Lena Rodriguez"]
  },
  cybersecurity: {
    title: "Cybersecurity",
    img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=900&q=80",
    desc: "Stay ahead of evolving digital threats with cutting-edge defense strategies. Learn from top security experts about protecting critical infrastructure in a connected world.",
    bullets: [
      "Zero-trust architecture implementation",
      "Ransomware defense and incident response",
      "Cloud security and DevSecOps best practices",
      "Live red-team vs blue-team demonstration"
    ],
    people: ["Marcus Johnson", "Priya Nair", "David Okonkwo"]
  },
  cloud: {
    title: "Cloud Computing",
    img: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=900&q=80",
    desc: "Discover how scalable cloud platforms are powering the world's most critical infrastructure. From multi-cloud strategies to serverless innovation.",
    bullets: [
      "Multi-cloud and hybrid cloud architecture patterns",
      "Serverless computing and edge deployments",
      "Cost optimization and FinOps strategies",
      "Kubernetes and container orchestration at scale"
    ],
    people: ["Sarah Mitchell", "Raj Patel", "Tomás Alvarez"]
  }
};

//  modal
var topicModal = new bootstrap.Modal(document.getElementById("topicModal"));

function showTopic(key) {
  var data = topics[key];
  if (!data) return;

  document.getElementById("topicModalTitle").textContent = data.title;
  document.getElementById("topicModalImage").src = data.img;
  document.getElementById("topicModalImage").alt = data.title;
  document.getElementById("topicModalDescription").textContent = data.desc;

  var list = document.getElementById("topicModalHighlights");
  list.innerHTML = "";
  data.bullets.forEach(function(b) {
    var li = document.createElement("li");
    li.textContent = b;
    list.appendChild(li);
  });

  var people = document.getElementById("topicModalSpeakers");
  people.innerHTML = "";
  data.people.forEach(function(name) {
    var span = document.createElement("span");
    span.className = "speaker-badge";
    span.innerHTML = '<i class="bi bi-person-fill me-1"></i>' + name;
    people.appendChild(span);
  });

  topicModal.show();
}

// clicking any "view more" button
document.getElementById("features").addEventListener("click", function(e) {
  var btn = e.target.closest(".view-more-btn");
  if (!btn) return;
  showTopic(btn.getAttribute("data-topic"));
});

// "register now" button directed to form
document.getElementById("modalRegisterBtn").addEventListener("click", function() {
  topicModal.hide();
  setTimeout(function() {
    document.getElementById("register").scrollIntoView({ behavior: "smooth" });
    setTimeout(function() { nameField.focus(); }, 500);
  }, 300);
});

// attendee counter
function runCounters() {
  counters.forEach(function(el) {
    var target = Number(el.dataset.target) || 0;
    var step = Math.ceil(target / 70);
    var current = 0;
    var timer = setInterval(function() {
      current += step;
      if (current >= target) {
        el.textContent = target.toLocaleString();
        clearInterval(timer);
      } else {
        el.textContent = current.toLocaleString();
      }
    }, 20);
  });
}

var statsSection = document.getElementById("stats");
if (statsSection && "IntersectionObserver" in window) {
  var obs = new IntersectionObserver(function(entries, o) {
    if (entries[0].isIntersecting) {
      runCounters();
      o.disconnect();
    }
  }, { threshold: 0.35 });
  obs.observe(statsSection);
} else {
  runCounters();
}

// email validation 
function looksLikeEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

// returns {label, color, level}
function checkStrength(pw) {
  var score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { label: "Weak", color: "danger", level: 25 };
  if (score === 2) return { label: "Medium", color: "warning", level: 50 };
  if (score === 3) return { label: "Strong", color: "success", level: 75 };
  return { label: "Very Strong", color: "success", level: 100 };
}

function setError(field, msg) {
  field.classList.add("is-invalid");
  var wrap = field.closest(".mb-3");
  if (!wrap) return;
  var fb = wrap.querySelector(".invalid-feedback");
  if (fb) {
    fb.textContent = msg;
    fb.style.display = "block";
  }
}

function clearError(field) {
  field.classList.remove("is-invalid");
  var wrap = field.closest(".mb-3");
  if (!wrap) return;
  var fb = wrap.querySelector(".invalid-feedback");
  if (fb) {
    fb.textContent = "";
    fb.style.display = "";
  }
}

// validation of each field true/false
function checkField(field) {
  var val = field.value.trim();

  if (field === nameField) {
    if (val.length < 2) { setError(field, "Please enter your full name."); return false; }
  }
  else if (field === emailField) {
    if (!looksLikeEmail(val)) { setError(field, "Enter a valid email address."); return false; }
  }
  else if (field === passField) {
    var s = checkStrength(val);
    if (val.length < 8) {
      setError(field, "Password must be at least 8 characters. Add numbers, letters, and symbols for a stronger password.");
      return false;
    }
    if (s.level < 50) {
      setError(field, "Add numbers, letters, and symbols for a stronger password.");
      return false;
    }
  }
  else if (field === commentsField) {
    if (field.value.length > 200) { setError(field, "Comments cannot exceed 200 characters."); return false; }
  }
  else if (field === termsField) {
    if (!field.checked) { setError(field, "You must agree to the terms."); return false; }
  }

  clearError(field);
  return true;
}

// updates as the user types
function refreshUI() {
  var name = nameField.value.trim();
  var email = emailField.value.trim();
  var pw = passField.value;
  var cm = commentsField.value;

  // welcome message
  if (!name && !email) {
    welcomeBox.textContent = "Welcome! Start your registration below.";
    welcomeBox.className = "alert alert-info";
  } else {
    welcomeBox.className = "alert alert-success";
    welcomeBox.textContent = "Hello " + (name || "there") + "!";
    if (email) welcomeBox.textContent += " We'll send details to " + email + ".";
  }

  // password strength 
  var s = checkStrength(pw);
  strengthBadge.textContent = s.label;
  strengthBadge.className = "badge bg-" + s.color + " ms-1";

  // char count
  var len = cm.length;
  charCounter.textContent = len;
  if (len > 180) charCounter.classList.add("text-warning");
  else charCounter.classList.remove("text-warning");

  // progress bar
  var score = 0;
  if (name.length >= 2) score++;
  if (looksLikeEmail(email)) score++;
  if (s.level >= 50) score++;
  if (cm.trim().length > 0) score++;
  if (termsField.checked) score++;

  var pct = Math.round((score / 5) * 100);
  progressBar.style.width = pct + "%";
  progressBar.textContent = pct + "%";
  progressBar.classList.remove("bg-danger", "bg-warning", "bg-success");
  if (pct < 40) progressBar.classList.add("bg-danger");
  else if (pct < 80) progressBar.classList.add("bg-warning");
  else progressBar.classList.add("bg-success");
}

// listeners
[nameField, emailField, passField, commentsField].forEach(function(f) {
  f.addEventListener("input", refreshUI);
  f.addEventListener("blur", function() { checkField(f); });
});
termsField.addEventListener("change", function() {
  refreshUI();
  checkField(termsField);
});

// submit function
form.addEventListener("submit", function(e) {
  e.preventDefault();

  // form field checker
  var ok = true;
  if (!checkField(nameField)) ok = false;
  if (!checkField(emailField)) ok = false;
  if (!checkField(passField)) ok = false;
  if (!checkField(commentsField)) ok = false;
  if (!checkField(termsField)) ok = false;

  if (!ok) {
    welcomeBox.className = "alert alert-danger";
    welcomeBox.textContent = "Please fix the highlighted fields before submitting.";
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Submitting...';

  setTimeout(function() {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="bi bi-send-fill me-2"></i>Register';

    var name = nameField.value.trim();
    var email = emailField.value.trim();

    welcomeBox.className = "alert alert-success";
    welcomeBox.textContent = "Thank you " + name + "! A confirmation email is on the way to " + email + ".";
    toast.show();

    // attendee counter
    totalAttendees++;
    attendeeCounter.textContent = totalAttendees.toLocaleString();
    attendeeCounter.classList.add("pop");
    setTimeout(function() { attendeeCounter.classList.remove("pop"); }, 400);

    form.reset();
    refreshUI();
  }, 1200);
});

// kick things off
refreshUI();