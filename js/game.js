(function () {
  var form = document.querySelector("#game-form");
  if (!form) return;

  var input = document.querySelector("#game-input");
  var output = document.querySelector("#game-output");
  var storageNote = document.querySelector("#storage-note");
  var achievementScreen = document.querySelector("#achievement-screen");
  var secretAchievement = document.querySelector("#secret-achievement");
  var traumaChoiceButtons = document.querySelector("#trauma-choice-buttons");
  var playAgain = document.querySelector("#play-again");
  var finalMessageLabel = achievementScreen.querySelector(".achievement-screen-label");
  var finalMessageHeading = achievementScreen.querySelector("h2");
  finalMessageLabel.hidden = true;
  finalMessageHeading.textContent = "ACHIEVEMENT UNLOCKED: Now you know a lot about me. Rejoice, choom!";
  var terminalStatus = document.querySelector(".terminal-status");
  var terminalStatusGroup = document.createElement("div");
  terminalStatusGroup.className = "terminal-status-group";
  terminalStatus.parentNode.insertBefore(terminalStatusGroup, terminalStatus);
  terminalStatusGroup.appendChild(terminalStatus);
  var etaBadge = document.createElement("span");
  etaBadge.className = "trauma-eta";
  etaBadge.setAttribute("role", "timer");
  etaBadge.setAttribute("aria-label", "AV arrival ETA");
  etaBadge.setAttribute("aria-live", "off");
  etaBadge.hidden = true;
  terminalStatusGroup.appendChild(etaBadge);
  var welcome = "Wassup, choom! Looking for some eddies? Type 'help' or tap a command below to access commands — or call for 'trauma team'.";
  var achievementNames = ["whoami", "education", "skills", "projects", "hobbies", "contact", "help"];
  var achievements = [];
  var secretFound = false;
  var awaitingTraumaAnswer = false;
  var traumaCountdownDuration = 180;
  var traumaCountdown = null;
  var arrivalMessage = "AV T-1410: patient NC-57442 secured. Administering stimulants. Patient is alive extracting.";
  var history = [];
  var historyIndex = 0;
  var outputVersion = 0;
  var outputQueue = Promise.resolve();
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var storageKey = "yariktf2-game-progress";
  var answers = {
    help: "Available commands: who is he, education, skills, projects, hobbies, contact, trauma team, clear. Find them all to unlock the final achievement. Psst... there are also secret commands.",
    whoami: "Yaroslav Medvediev, aka Yariktf2. 19 years old, originally from Kyiv, Ukraine. Computer Science student at ADA University.",
    education: "School No. 269, Kyiv, Ukraine — 2 years.\nAnkara Lyceum, Azerbaijan — finished school there.\nADA University — Computer Science student.\nOlympiads: took part in RFO twice and reached the second round. Won the Azercell Cup.",
    skills: "C++ — basic and more complex code.\nPython — a bit.\nWrote code for our LEGO Mindstorms robot with the help of AI.\nVideo editing — edited all three of my course project videos myself.\nPhoto editing — Adobe Photoshop.\nAudio editing — Adobe Audition.",
    hobbies: "Playing video games and hanging out with my friends.\nFavorite game: Team Fortress 2.\nAlso playing: Cities: Skylines II, Hearts of Iron IV, Warframe, Cyberpunk 2077, Helldivers.\nFavorite company: Valve. Dream: to become a game developer at Valve."
  };
  var projectAnswer = [
    { text: "01 Logic Gates on a Breadboard — AND and OR gates with buttons and an LED (Team 26).\n02 Hour of Code — taught a coding lesson to 5th–7th graders (Team 26).\n03 LEGO Mindstorms Robot — built and programmed a robot to drive through a track (Team 26).\nFull details: " },
    { text: "projects page", href: "projects.html" },
    { text: "." }
  ];

  function reportStorageError(message, error) {
    console.warn(message, error);
    storageNote.hidden = false;
    storageNote.textContent = "Progress could not be saved in this browser.";
  }

  function loadProgress() {
    try {
      var stored = localStorage.getItem(storageKey);
      if (!stored) return;
      var parsed = JSON.parse(stored);
      if (!parsed || typeof parsed !== "object") {
        throw new Error("Saved game progress has an invalid format.");
      }
      if (Array.isArray(parsed.achievements)) {
        achievements = achievementNames.filter(function (name) {
          return parsed.achievements.indexOf(name) !== -1;
        });
      }
      secretFound = parsed.secretFound === true;
    } catch (error) {
      reportStorageError("Unable to load saved game progress.", error);
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        achievements: achievements,
        secretFound: secretFound
      }));
      storageNote.hidden = true;
    } catch (error) {
      reportStorageError("Unable to save game progress.", error);
    }
  }

  function renderAchievements(newAchievement) {
    document.querySelectorAll("[data-achievement]").forEach(function (badge) {
      var isUnlocked = achievements.indexOf(badge.dataset.achievement) !== -1;
      var badgeName = badge.dataset.achievement === "whoami" ? "WHO IS HE" : badge.dataset.achievement.toUpperCase();
      badge.classList.toggle("is-unlocked", isUnlocked);
      badge.setAttribute("aria-label", badgeName + (isUnlocked ? " unlocked" : " locked"));
      if (newAchievement === badge.dataset.achievement) {
        badge.classList.remove("badge-pop");
        void badge.offsetWidth;
        badge.classList.add("badge-pop");
      }
    });

    secretAchievement.classList.toggle("is-unlocked", secretFound);
    secretAchievement.setAttribute("aria-label", "SECRET FOUND" + (secretFound ? " unlocked" : " locked"));
    if (newAchievement === "secret") {
      secretAchievement.classList.remove("badge-pop");
      void secretAchievement.offsetWidth;
      secretAchievement.classList.add("badge-pop");
    }

    document.querySelector("#achievement-count").textContent =
      "Achievements: " + achievements.length + " / " + achievementNames.length;
    var achievementProgress = document.querySelector("#achievement-progress");
    achievementProgress.value = achievements.length;
    achievementProgress.textContent = Math.round((achievements.length / achievementNames.length) * 100) + "%";
    achievementScreen.hidden = achievements.length !== achievementNames.length;
  }

  function typeText(node, text, version) {
    if (reducedMotion) {
      node.textContent = text;
      return Promise.resolve();
    }

    return new Promise(function (resolve) {
      var index = 0;
      function typeNextCharacter() {
        if (version !== outputVersion || index >= text.length) {
          resolve();
          return;
        }
        node.appendData(text.charAt(index));
        index += 1;
        window.setTimeout(typeNextCharacter, 6);
      }
      typeNextCharacter();
    });
  }

  function typeSegments(line, segments, version) {
    var segmentIndex = 0;
    function typeNextSegment() {
      if (version !== outputVersion || segmentIndex >= segments.length) {
        return Promise.resolve();
      }
      var segment = segments[segmentIndex];
      segmentIndex += 1;
      var element = document.createElement(segment.href ? "a" : "span");
      var textNode = document.createTextNode("");
      if (segment.href) {
        element.href = segment.href;
        if (segment.external) {
          element.target = "_blank";
          element.rel = "noopener";
        }
      }
      element.appendChild(textNode);
      line.appendChild(element);
      return typeText(textNode, segment.text, version).then(typeNextSegment);
    }
    return typeNextSegment();
  }

  function queueOutput(command, segments) {
    var version = outputVersion;
    outputQueue = outputQueue.then(function () {
      if (version !== outputVersion) return;
      if (command) {
        var echo = document.createElement("p");
        echo.className = "terminal-command-echo";
        echo.textContent = "$ " + command;
        output.appendChild(echo);
      }
      var line = document.createElement("p");
      line.className = "terminal-answer";
      output.appendChild(line);
      return typeSegments(line, segments, version);
    }).then(function () {
      output.scrollTop = output.scrollHeight;
    }).catch(function (error) {
      console.error("Unable to print terminal output.", error);
    });
    return outputQueue;
  }

  function clearOutput() {
    outputVersion += 1;
    outputQueue = Promise.resolve();
    awaitingTraumaAnswer = false;
    traumaChoiceButtons.hidden = true;
    output.replaceChildren();
  }

  function unlockAchievement(command) {
    if (achievements.indexOf(command) !== -1) return;
    achievements.push(command);
    renderAchievements(command);
    saveProgress();
  }

  function unlockSecretBadge() {
    if (secretFound) return;
    secretFound = true;
    renderAchievements("secret");
    saveProgress();
  }

  function startTraumaTeamCall(command) {
    if (traumaCountdown) {
      queueOutput(command, [{ text: "AV is already on the way, choom. Hold on." }]);
      return;
    }

    unlockSecretBadge();
    var requestVersion = outputVersion;
    var localHour = new Date().getHours();
    var greeting = localHour >= 5 && localHour < 12
      ? "morning"
      : localHour >= 12 && localHour < 18
        ? "afternoon"
        : "evening";
    queueOutput(command, [{
      text: "TRAUMA TEAM INTERNATIONAL — Good " + greeting + ", user. Are you a Platinum client? (yes / no)"
    }])
      .then(function () {
        if (requestVersion !== outputVersion) return;
        awaitingTraumaAnswer = true;
        traumaChoiceButtons.hidden = false;
        input.focus();
      });
  }

  function formatCountdown(secondsRemaining) {
    var minutes = Math.floor(secondsRemaining / 60);
    var seconds = secondsRemaining % 60;
    return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
  }

  function updateTraumaCountdownDisplay() {
    if (!traumaCountdown) return;
    var remaining = formatCountdown(traumaCountdown.remainingSeconds);
    etaBadge.textContent = "AV ETA " + remaining;
    if (traumaCountdown.display) traumaCountdown.display.textContent = remaining;
  }

  function scrollOutputToBottom(smooth) {
    if (smooth && !reducedMotion) {
      output.scrollTo({ top: output.scrollHeight, behavior: "smooth" });
    } else {
      output.scrollTop = output.scrollHeight;
    }
  }

  function appendTerminalMessage(text) {
    var line = document.createElement("p");
    line.className = "terminal-answer";
    line.textContent = text;
    output.appendChild(line);
    scrollOutputToBottom(true);
  }

  function startTraumaCountdown() {
    traumaCountdown = {
      remainingSeconds: traumaCountdownDuration,
      display: null,
      intervalId: null
    };
    etaBadge.hidden = false;
    updateTraumaCountdownDisplay();

    traumaCountdown.intervalId = window.setInterval(function () {
      if (!traumaCountdown) return;
      traumaCountdown.remainingSeconds -= 1;
      if (traumaCountdown.remainingSeconds <= 0) {
        window.clearInterval(traumaCountdown.intervalId);
        traumaCountdown.remainingSeconds = 0;
        updateTraumaCountdownDisplay();
        traumaCountdown = null;
        etaBadge.hidden = true;
        etaBadge.textContent = "";
        appendTerminalMessage(arrivalMessage);
        return;
      }
      updateTraumaCountdownDisplay();
    }, 1000);
  }

  function addTraumaDispatch() {
    if (!traumaCountdown) return;

    var image = document.createElement("img");
    image.className = "trauma-image";
    image.addEventListener("load", function () {
      scrollOutputToBottom(true);
    });
    image.src = "images/trauma.jpeg";
    image.alt = "Trauma Team AV on the way";
    output.appendChild(image);

    var countdown = document.createElement("p");
    countdown.className = "trauma-countdown";
    countdown.setAttribute("role", "timer");
    countdown.setAttribute("aria-label", "AV arrival countdown");
    countdown.setAttribute("aria-live", "off");
    traumaCountdown.display = countdown;
    updateTraumaCountdownDisplay();
    output.appendChild(countdown);
    scrollOutputToBottom(true);
  }

  function answerTraumaTeam(command) {
    awaitingTraumaAnswer = false;
    traumaChoiceButtons.hidden = true;
    input.focus();

    if (command === "yes") {
      startTraumaCountdown();
      var responseVersion = outputVersion;
      queueOutput(command, [{
        text: "Trauma Team emergency extraction unit dispatched. ETA: 180 seconds. Your premium plan covers 90% of the estimated rescue and treatment costs."
      }])
        .then(function () {
          if (responseVersion === outputVersion) addTraumaDispatch();
        });
    } else {
      queueOutput(command, [{ text: "Platinum client not approved. We are moving out — you're on your own, choom." }]);
    }
  }

  function buildEmailAddress() {
    return ["medvedev", "141007"].join("") + "@" + ["gmail", "com"].join(".");
  }

  function contactAnswer() {
    var email = buildEmailAddress();
    return [
      { text: "GitHub: " },
      { text: "github.com/Yarikpro", href: "https://github.com/Yarikpro", external: true },
      { text: "\nYouTube: " },
      { text: "youtube.com/@yariktf", href: "https://www.youtube.com/@yariktf", external: true },
      { text: "\nSteam: " },
      { text: "steamcommunity.com/id/yariktf2", href: "https://steamcommunity.com/id/yariktf2", external: true },
      { text: "\nEmail: " },
      { text: email, href: "mailto:" + email, external: true }
    ];
  }

  function secretUnlockToken() {
    try {
      sessionStorage.setItem("secret-page-unlocked", "true");
      return true;
    } catch (error) {
      console.error("Unable to prepare the secret page.", error);
      storageNote.hidden = false;
      storageNote.textContent = "The secret page could not be opened in this browser.";
      return false;
    }
  }

  function runCommand(rawCommand, remember) {
    var command = rawCommand.trim().toLowerCase();
    if (!command) return;
    var achievementCommand = command === "who is he" || command === "whoami" ? "whoami" : command;

    if (remember) {
      history.push(command);
      historyIndex = history.length;
    }

    if (awaitingTraumaAnswer) {
      if (command === "yes" || command === "no") {
        answerTraumaTeam(command);
      } else {
        queueOutput(command, [{ text: "Answer yes or no, choom — the clock is ticking." }]);
      }
      return;
    }

    if (command === "clear") {
      clearOutput();
      return;
    }

    if (command === "yariktf2") {
      unlockSecretBadge();
      queueOutput(command, [{ text: "Secret unlocked! Opening the hidden page..." }]).then(function () {
        window.setTimeout(function () {
          if (secretUnlockToken()) window.location.href = "secret.html";
        }, 1500);
      });
      return;
    }

    if (command === "valve") {
      unlockSecretBadge();
      queueOutput(command, [{ text: "Application sent to Valve... Waiting for a reply since 2026. (Still waiting.)" }]);
      return;
    }

    if (command === "trauma team" || command === "traumateam") {
      startTraumaTeamCall(command);
      return;
    }

    if (achievementNames.indexOf(achievementCommand) === -1) {
      queueOutput(command, [{ text: "Command not found. Type 'help' to see available commands." }]);
      return;
    }

    unlockAchievement(achievementCommand);
    if (achievementCommand === "projects") {
      queueOutput(command, projectAnswer);
    } else if (achievementCommand === "contact") {
      queueOutput(command, contactAnswer());
    } else {
      queueOutput(command, [{ text: answers[achievementCommand] }]);
    }
  }

  function resetGame() {
    clearOutput();
    achievements = [];
    secretFound = false;
    history = [];
    historyIndex = 0;
    renderAchievements();
    saveProgress();
    input.value = "";
    queueOutput("", [{ text: welcome }]);
  }

  loadProgress();
  renderAchievements();
  queueOutput("", [{ text: welcome }]);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    runCommand(input.value, true);
    input.value = "";
  });

  input.addEventListener("keydown", function (event) {
    if (event.key === "ArrowUp") {
      if (!history.length) return;
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
    } else if (event.key === "ArrowDown") {
      if (!history.length) return;
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = historyIndex === history.length ? "" : history[historyIndex];
    }
  });

  document.querySelectorAll("[data-command]").forEach(function (button) {
    button.addEventListener("click", function () {
      runCommand(button.dataset.command, true);
    });
  });

  document.querySelectorAll("[data-trauma-answer]").forEach(function (button) {
    button.addEventListener("click", function () {
      runCommand(button.dataset.traumaAnswer, false);
    });
  });

  playAgain.addEventListener("click", resetGame);
})();
