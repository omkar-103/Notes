const noteForm = document.getElementById("noteForm");
const noteInput = document.getElementById("noteInput");
const categorySelect = document.getElementById("categorySelect");
const noteList = document.getElementById("noteList");
const emptyMessage = document.getElementById("emptyMessage");
const message = document.getElementById("message");
const noteCount = document.getElementById("noteCount");
const clearButton = document.getElementById("clearButton");

let notes = JSON.parse(localStorage.getItem("notes")) || [];

function saveNotes() {
  localStorage.setItem("notes", JSON.stringify(notes));
}

function makeButton(text, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.appendChild(document.createTextNode(text));
  button.setAttribute("data-action", action);

  if (action === "delete") {
    button.classList.add("delete-button");
  }

  return button;
}

function makeNoteCard(note) {
  const card = document.createElement("div");
  card.className = "note-card";
  card.setAttribute("data-id", note.id);
  card.setAttribute("data-status", note.status);
  card.setAttribute("data-category", note.category);

  if (note.status === "completed") {
    card.classList.add("completed");
  }

  const noteInfo = document.createElement("div");
  const noteText = document.createElement("p");
  noteText.appendChild(document.createTextNode(note.text));

  const category = document.createElement("span");
  category.className = "category";
  category.appendChild(document.createTextNode(note.category));
  noteInfo.append(noteText, category);

  const buttons = document.createElement("div");
  buttons.className = "note-buttons";
  buttons.append(
    makeButton("Edit", "edit"),
    makeButton(note.status === "completed" ? "Undo" : "Done", "complete"),
    makeButton("Delete", "delete")
  );

  card.append(noteInfo, buttons);
  return card;
}

function showNotes() {
  noteList.textContent = "";

  const group = document.createDocumentFragment();
  notes.forEach(function (note) {
    group.appendChild(makeNoteCard(note));
  });
  noteList.appendChild(group);

  emptyMessage.classList.toggle("hidden", notes.length > 0);
  noteCount.textContent = notes.length + (notes.length === 1 ? " note" : " notes");
  clearButton.disabled = notes.length === 0;
}

noteForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const currentValue = noteInput.value.trim();
  const originalValue = noteInput.getAttribute("value");
  console.log("Current value:", currentValue, "Original value:", originalValue);

  if (currentValue === "") {
    message.textContent = "Please write a note first.";
    return;
  }

  const newNote = {
    id: Date.now().toString(),
    text: currentValue,
    category: categorySelect.value,
    status: "pending"
  };

  notes.unshift(newNote);
  saveNotes();
  showNotes();
  noteForm.reset();
  message.textContent = "";
});


noteList.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const card = button.closest(".note-card");
  const id = card.dataset.id;
  const action = button.dataset.action;
  const index = notes.findIndex(function (note) {
    return note.id === id;
  });

  if (action === "delete") {
    notes.splice(index, 1);
    card.remove();
    saveNotes();
    showNotes();
  }

  if (action === "complete") {
    const isDone = card.getAttribute("data-status") === "completed";
    notes[index].status = isDone ? "pending" : "completed";
    card.setAttribute("data-status", notes[index].status);

    
    if (card.hasAttribute("data-changed")) {
      card.removeAttribute("data-changed");
    } else {
      card.setAttribute("data-changed", "yes");
    }

    saveNotes();
    showNotes();
  }

  if (action === "edit") {
    showEditBox(card, notes[index]);
  }
});

function showEditBox(card, note) {
  const editArea = document.createElement("div");
  editArea.className = "edit-area";

  const editInput = document.createElement("input");
  editInput.value = note.text;

  const saveButton = makeButton("Save", "save");
  const cancelButton = makeButton("Cancel", "cancel");

  editArea.append(editInput);
  editInput.after(saveButton, cancelButton);
  editArea.prepend(document.createTextNode(""));

  const smallText = document.createElement("small");
  smallText.textContent = "Editing note";
  card.before(smallText);
  card.replaceWith(editArea);
  editInput.focus();

  saveButton.addEventListener("click", function () {
    if (editInput.value.trim() !== "") {
      note.text = editInput.value.trim();
      saveNotes();
    }
    smallText.remove();
    showNotes();
  });

  cancelButton.addEventListener("click", function () {
    smallText.remove();
    showNotes();
  });
}

clearButton.addEventListener("click", function () {
  notes = [];
  saveNotes();
  showNotes();
});

const themeButton = document.getElementById("themeButton");

themeButton.addEventListener("click", function () {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  themeButton.textContent = isDark ? "Light mode" : "Dark mode";
});

document.body.addEventListener("click", function () {
  console.log("Capturing: body");
}, true);

document.body.addEventListener("click", function () {
  console.log("Bubbling: body");
});

showNotes();
