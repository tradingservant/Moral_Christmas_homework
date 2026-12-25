(function () {
  "use strict";

  var TEXT_KEY = {
    "1": { answer: "few" },
    "2": { answer: "was" },
    "3": { answer: "little" },
    "4": { answer: "very" },
    "5": { answer: "was" },
    "6": { answer: "when", provisional: true, display: "when" },
    "7": { answer: "too", provisional: true, display: "Too" },
    "8": { answer: "enough" },
    "13": { answer: "charity" },
    "14": { answer: "information" },
    "15": { answer: "went" },
    "16": { answer: "is" },
    "17": { answer: "has performed" },
    "18": { answer: "developed" },
    "19": { answer: "was" },
    "20": { answer: "took" },
    "21": { answer: "was" },
    "22": { answer: "saw" },
    "23": { answer: "learn" },
    "24": { answer: "became" },
    "25": { answer: "sequel" },
    "26": { answer: "escape" },
    "27": { answer: "storyline" },
    "28": { answer: "twists" },
    "29": { answer: "teamwork" }
  };

  var MCQ_KEY = {
    "9": "D",
    "10": "C",
    "11": "B",
    "12": "A"
  };

  var PAGE_ITEMS = {
    "1": ["1", "2", "3", "4", "5", "6", "7", "8"],
    "2": ["9", "10", "11", "12", "13", "14"],
    "3": ["15", "16", "17", "18", "19", "20", "21", "22", "23", "24"],
    "4": ["25", "26", "27", "28", "29"]
  };

  var selectedMcq = {
    "9": "",
    "10": "",
    "11": "",
    "12": ""
  };

  var checkedPages = {
    "1": false,
    "2": false,
    "3": false,
    "4": false
  };

  function normalize(value) {
    return String(value || "")
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();
  }

  function feedbackEl(id) {
    return document.getElementById("fb-" + id);
  }

  function setFeedback(id, text, kind) {
    var el = feedbackEl(id);
    if (!el) return;
    el.hidden = false;
    el.textContent = text;
    el.className = "feedback is-" + kind;
  }

  function clearItemFeedback(id) {
    var el = feedbackEl(id);
    if (!el) return;
    el.hidden = true;
    el.textContent = "";
    el.className = "feedback";
  }

  function clearItemMarks(id) {
    var input = document.getElementById("ans-" + id);
    if (input) {
      input.classList.remove("is-correct", "is-wrong", "is-provisional");
    }
    var fieldset = document.querySelector('.mcq[data-question="' + id + '"]');
    if (fieldset) {
      fieldset.querySelectorAll(".choice").forEach(function (btn) {
        btn.classList.remove("is-correct", "is-wrong");
      });
    }
  }

  function selectChoice(question, value) {
    selectedMcq[question] = value;
    var fieldset = document.querySelector('.mcq[data-question="' + question + '"]');
    if (!fieldset) return;
    fieldset.querySelectorAll(".choice").forEach(function (btn) {
      var selected = btn.getAttribute("data-value") === value;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-checked", selected ? "true" : "false");
    });
  }

  function checkTextItem(id) {
    var spec = TEXT_KEY[id];
    var input = document.getElementById("ans-" + id);
    var given = input ? input.value : "";
    var matched = normalize(given) === normalize(spec.answer);

    if (spec.provisional) {
      if (input) {
        input.classList.remove("is-correct", "is-wrong");
        input.classList.add("is-provisional");
      }
      setFeedback(
        id,
        id + ". 暫定 / provisional. 暫定答案，之後再同學生討論: " + spec.display,
        "provisional"
      );
      return { confirmed: false, matched: matched };
    }

    if (input) {
      input.classList.toggle("is-correct", matched);
      input.classList.toggle("is-wrong", !matched);
    }

    if (matched) {
      setFeedback(id, id + ". Correct.", "correct");
    } else if (!normalize(given)) {
      setFeedback(id, id + ". No answer yet. Answer: " + spec.answer, "wrong");
    } else {
      setFeedback(id, id + ". Not yet. Answer: " + spec.answer, "wrong");
    }

    return { confirmed: true, matched: matched };
  }

  function checkMcqItem(id) {
    var expected = MCQ_KEY[id];
    var given = selectedMcq[id];
    var matched = given === expected;
    var fieldset = document.querySelector('.mcq[data-question="' + id + '"]');

    if (fieldset) {
      fieldset.querySelectorAll(".choice").forEach(function (btn) {
        var value = btn.getAttribute("data-value");
        btn.classList.toggle("is-correct", value === expected);
        btn.classList.toggle("is-wrong", value === given && given !== expected);
      });
    }

    if (matched) {
      setFeedback(id, id + ". Correct.", "correct");
    } else if (!given) {
      setFeedback(id, id + ". No answer yet. Answer: " + expected, "wrong");
    } else {
      setFeedback(id, id + ". Not yet. Answer: " + expected, "wrong");
    }

    return { confirmed: true, matched: matched };
  }

  function checkPage(page) {
    var items = PAGE_ITEMS[page];
    if (!items) return;

    checkedPages[page] = true;

    var confirmedTotal = 0;
    var confirmedRight = 0;
    var provisionalMatched = 0;

    items.forEach(function (id) {
      clearItemMarks(id);
      clearItemFeedback(id);

      var result = MCQ_KEY[id] ? checkMcqItem(id) : checkTextItem(id);
      if (result.confirmed) {
        confirmedTotal += 1;
        if (result.matched) confirmedRight += 1;
      } else if (result.matched) {
        provisionalMatched += 1;
      }
    });

    var score = document.getElementById("score-" + page);
    if (!score) return;

    score.hidden = false;
    if (page === "1") {
      score.textContent =
        "Checked page 1: " +
        confirmedRight +
        " / " +
        confirmedTotal +
        " confirmed items. Questions 6 and 7 are provisional / 暫定 (" +
        provisionalMatched +
        " / 2 match the teacher sample).";
    } else {
      score.textContent =
        "Checked page " + page + ": " + confirmedRight + " / " + confirmedTotal + ".";
    }
  }

  function tryAgain() {
    Object.keys(checkedPages).forEach(function (page) {
      checkedPages[page] = false;
    });

    document.querySelectorAll("input[type='text']").forEach(function (input) {
      input.value = "";
      input.classList.remove("is-correct", "is-wrong", "is-provisional");
    });

    Object.keys(selectedMcq).forEach(function (id) {
      selectedMcq[id] = "";
    });

    document.querySelectorAll(".choice").forEach(function (btn) {
      btn.classList.remove("is-selected", "is-correct", "is-wrong");
      btn.setAttribute("aria-checked", "false");
    });

    document.querySelectorAll(".feedback").forEach(function (el) {
      el.hidden = true;
      el.textContent = "";
      el.className = "feedback";
    });

    document.querySelectorAll(".score").forEach(function (score) {
      score.hidden = true;
      score.textContent = "";
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".mcq").forEach(function (fieldset) {
    var question = fieldset.getAttribute("data-question");
    fieldset.querySelectorAll(".choice").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectChoice(question, btn.getAttribute("data-value"));
        if (checkedPages["2"]) checkPage("2");
      });
    });
  });

  document.querySelectorAll(".js-check-page").forEach(function (btn) {
    btn.addEventListener("click", function () {
      checkPage(btn.getAttribute("data-page"));
    });
  });

  document.querySelectorAll(".js-try").forEach(function (btn) {
    btn.addEventListener("click", tryAgain);
  });
})();
