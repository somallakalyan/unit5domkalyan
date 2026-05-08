let books = [];

const addBookSection = document.querySelector(".add-book-section");
const toggleFormBtn = document.getElementById("toggle-form");
const typeSelect = document.getElementById("type");
const ebookDetails = document.getElementById("ebook-details");
const bookForm = document.getElementById("book-form");
const bookList = document.getElementById("book-list");

toggleFormBtn.addEventListener("click", () => {
  if (addBookSection.style.display === "none") {
    addBookSection.style.display = "block";
    toggleFormBtn.textContent = "Hide Form";
  } else {
    addBookSection.style.display = "none";
    toggleFormBtn.textContent = "Add New Book";
  }
});


typeSelect.addEventListener("change", () => {
  if (typeSelect.value === "ebook") {
    ebookDetails.style.display = "block";
  } else {
    ebookDetails.style.display = "none";
  }
});


class Book {
  constructor(title, author) {
    this.title = title;
    this.author = author;
    this.id = Date.now();
    this.type = "physical";
    this.available = true;
    this.borrower = null;
  }

  borrow(name) {
    this.available = false;
    this.borrower = name;
  }

  markReturn() {
    this.available = true;
    this.borrower = null;
  }

  getHTML() {
    const div = document.createElement("div");
    div.className = `book-card ${this.available ? "available" : "borrowed"}`;
    div.dataset.id = this.id;

    div.innerHTML = `
      <h3 class="book-title">${this.title}</h3>
      <div class="book-meta">Author: ${this.author}</div>
      <div class="book-meta">
        ${this.available ? "Available" : "Borrowed by " + this.borrower}
      </div>
      <div class="book-actions">
        ${
          this.available
            ? `<button class="btn btn-borrow">Borrow</button>`
            : `<button class="btn btn-return">Return</button>`
        }
        <button class="btn btn-remove">Remove</button>
      </div>
    `;

    return div;
  }
}


class Ebook extends Book {
  constructor(title, author, fileSize) {
    super(title, author);
    this.type = "ebook";
    this.fileSize = fileSize;
  }

  getHTML() {
    const div = document.createElement("div");
    div.className = "book-card ebook";
    div.dataset.id = this.id;

    div.innerHTML = `
      <h3 class="book-title">${this.title}</h3>
      <div class="book-meta">Author: ${this.author}</div>
      <div class="book-meta">File Size: ${this.fileSize} MB</div>
      <div class="book-actions">
        <button class="btn btn-borrow">Download</button>
        <button class="btn btn-remove">Remove</button>
      </div>
    `;

    return div;
  }
}


bookForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = document.getElementById("title").value;
  const author = document.getElementById("author").value;
  const type = typeSelect.value;

  let newBook;

  if (type === "ebook") {
    const fileSize = document.getElementById("file-size").value;
    newBook = new Ebook(title, author, fileSize);
  } else {
    newBook = new Book(title, author);
  }

  books.push(newBook);
  saveBooks();
  displayBooks();

  bookForm.reset();
});


function displayBooks() {
  bookList.innerHTML = "";

  if (books.length === 0) {
    bookList.innerHTML = "<p>No Books Found</p>";
    return;
  }

  books.forEach((book) => {
    const bookCard = book.getHTML();
    bookList.appendChild(bookCard);
  });

  addEventListeners();
}


function addEventListeners() {
  document.querySelectorAll(".btn-borrow").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = e.target.closest(".book-card").dataset.id;
      const book = books.find((b) => b.id == id);

      if (book.type === "ebook") {
        alert("Downloading...");
        return;
      }

      if (book.available) {
        const name = prompt("Enter your name:");
        if (name) book.borrow(name);
      } else {
        book.markReturn();
      }

      saveBooks();
      displayBooks();
    });
  });

  document.querySelectorAll(".btn-remove").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (!confirm("Remove this book?")) return;

      const id = e.target.closest(".book-card").dataset.id;
      books = books.filter((b) => b.id != id);

      saveBooks();
      displayBooks();
    });
  });
}


function saveBooks() {
  localStorage.setItem("booksArray", JSON.stringify(books));
}

function loadBooks() {
  const data = localStorage.getItem("booksArray");
  if (!data) return;

  const parsed = JSON.parse(data);

  books = parsed.map((obj) => {
    if (obj.type === "ebook") {
      const book = new Ebook(obj.title, obj.author, obj.fileSize);
      book.id = obj.id;
      return book;
    } else {
      const book = new Book(obj.title, obj.author);
      book.id = obj.id;
      book.available = obj.available;
      book.borrower = obj.borrower;
      return book;
    }
  });

  displayBooks();
}

loadBooks();