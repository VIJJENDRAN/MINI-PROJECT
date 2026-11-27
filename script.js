const books = [
  {
    title: "The Midnight Library",
    author: "Matt Haig",
    price: 16.99,
    category: "Fiction",
    cover: "https://covers.openlibrary.org/b/id/10313767-L.jpg",
    alt: "Cover of The Midnight Library by Matt Haig"
  },
  {
    title: "The Little Prince",
    author: "Antoine de Saint-Exupéry",
    price: 12.50,
    category: "Fiction",
    cover: "https://covers.openlibrary.org/b/id/10708272-L.jpg",
    alt: "Cover of The Little Prince by Antoine de Saint-Exupéry"
  },
  {
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    price: 18.00,
    category: "Science",
    cover: "https://covers.openlibrary.org/b/id/10432365-L.jpg",
    alt: "Cover of A Brief History of Time by Stephen Hawking"
  },
  {
    title: "The Hidden Life of Trees",
    author: "Peter Wohlleben",
    price: 21.00,
    category: "Science",
    cover: "https://covers.openlibrary.org/b/id/8064205-L.jpg",
    alt: "Cover of The Hidden Life of Trees by Peter Wohlleben"
  },
  {
    title: "Hello World",
    author: "Hannah Fry",
    price: 17.50,
    category: "Technology",
    cover: "https://covers.openlibrary.org/b/id/10567981-L.jpg",
    alt: "Cover of Hello World by Hannah Fry"
  },
  {
    title: "Steve Jobs",
    author: "Walter Isaacson",
    price: 22.00,
    category: "Biography",
    cover: "https://covers.openlibrary.org/b/id/12374726-L.jpg",
    alt: "Cover of Steve Jobs by Walter Isaacson"
  },
  {
    title: "The Creative Act",
    author: "Rick Rubin",
    price: 19.99,
    category: "Biography",
    cover: "https://covers.openlibrary.org/b/id/13316390-L.jpg",
    alt: "Cover of The Creative Act by Rick Rubin"
  },
  {
    title: "The Silk Roads",
    author: "Peter Frankopan",
    price: 24.00,
    category: "History",
    cover: "https://covers.openlibrary.org/b/id/8963642-L.jpg",
    alt: "Cover of The Silk Roads by Peter Frankopan"
  },
  {
    title: "A Short History of Nearly Everything",
    author: "Bill Bryson",
    price: 20.00,
    category: "History",
    cover: "https://covers.openlibrary.org/b/id/12725620-L.jpg",
    alt: "Cover of A Short History of Nearly Everything by Bill Bryson"
  }
];

const bookGrid = document.querySelector("#book-grid");
const searchInput = document.querySelector("#book-search");
const searchControl = document.querySelector("#search-control");
const searchSuggestions = document.querySelector("#search-suggestions");
const searchResultsCount = document.querySelector("#search-results-count");
const clearSearchButton = document.querySelector("#clear-search");
const clearSearchFiltersButton = document.querySelector("#clear-search-filters");
const categoryFilter = document.querySelector("#category-filter");
const emptyMessage = document.querySelector("#empty-message");
const cartCount = document.querySelector("#cart-count");
const cartItemsContainer = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartContent = document.querySelector("#cart-content");
const cartItemCount = document.querySelector("#summary-item-count");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartTotal = document.querySelector("#cart-total");
const clearCartButton = document.querySelector("#clear-cart");
const cartFeedback = document.querySelector("#cart-feedback");
const cartStorageKey = "bluebird-books-cart";
let activeSuggestionIndex = -1;

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function highlightTitle(title, searchTerm) {
  if (!searchTerm) return escapeHtml(title);

  const matchIndex = title.toLowerCase().indexOf(searchTerm);
  if (matchIndex === -1) return escapeHtml(title);

  const beforeMatch = escapeHtml(title.slice(0, matchIndex));
  const match = escapeHtml(title.slice(matchIndex, matchIndex + searchTerm.length));
  const afterMatch = escapeHtml(title.slice(matchIndex + searchTerm.length));
  return `${beforeMatch}<mark>${match}</mark>${afterMatch}`;
}

function getMatchingBooks() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;

  return books.filter((book) => {
    const matchesTitle = book.title.toLowerCase().includes(searchTerm);
    const matchesCategory = selectedCategory === "all" || book.category === selectedCategory;
    return matchesTitle && matchesCategory;
  });
}

function closeSearchSuggestions() {
  activeSuggestionIndex = -1;
  searchSuggestions.hidden = true;
  searchInput.setAttribute("aria-expanded", "false");
  searchInput.removeAttribute("aria-activedescendant");
}

function renderSearchSuggestions() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  if (!searchTerm || document.activeElement !== searchInput) {
    closeSearchSuggestions();
    return;
  }

  const suggestions = getMatchingBooks().slice(0, 5);
  if (!suggestions.length) {
    closeSearchSuggestions();
    return;
  }

  searchSuggestions.innerHTML = suggestions.map((book, index) => `
    <li role="presentation">
      <button class="suggestion-option" id="search-option-${index}" type="button" role="option" aria-selected="false" data-title="${escapeHtml(book.title)}">
        <img src="${book.cover}" alt="" loading="lazy">
        <span class="suggestion-info">
          <strong>${highlightTitle(book.title, searchTerm)}</strong>
          <small>${escapeHtml(book.author)}</small>
        </span>
        <span class="suggestion-category">${escapeHtml(book.category)}</span>
      </button>
    </li>
  `).join("");
  activeSuggestionIndex = -1;
  searchSuggestions.hidden = false;
  searchInput.setAttribute("aria-expanded", "true");
}

function setActiveSuggestion(index) {
  const options = searchSuggestions.querySelectorAll('[role="option"]');
  if (!options.length) return;

  activeSuggestionIndex = (index + options.length) % options.length;
  options.forEach((option, optionIndex) => {
    const isActive = optionIndex === activeSuggestionIndex;
    option.setAttribute("aria-selected", String(isActive));
    if (isActive) {
      searchInput.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    }
  });
}

function selectSearchSuggestion(title) {
  searchInput.value = title;
  renderBooks();
  closeSearchSuggestions();
  searchInput.focus();

  const selectedCard = Array.from(bookGrid.children).find((card) => card.dataset.title === title);
  if (selectedCard) selectedCard.scrollIntoView({ behavior: "smooth", block: "center" });
}

function loadCart() {
  try {
    const savedCart = localStorage.getItem(cartStorageKey);
    if (!savedCart) return {};

    const parsedCart = JSON.parse(savedCart);
    if (!parsedCart || typeof parsedCart !== "object" || Array.isArray(parsedCart)) {
      throw new Error("Saved cart data must be an object.");
    }

    return Object.fromEntries(Object.entries(parsedCart).filter(([title, quantity]) => {
      const isValidEntry = books.some((book) => book.title === title)
        && Number.isSafeInteger(quantity)
        && quantity > 0;
      if (!isValidEntry) console.error(`Ignoring invalid saved cart entry for "${title}".`);
      return isValidEntry;
    }));
  } catch (error) {
    console.error("Could not load the saved shopping cart:", error);
    cartFeedback.textContent = "We couldn’t restore your saved cart. You can still add books.";
    return {};
  }
}

let cart = loadCart();

function saveCart() {
  try {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    cartFeedback.textContent = "";
  } catch (error) {
    console.error("Could not save the shopping cart:", error);
    cartFeedback.textContent = "Your cart changed, but we couldn’t save it for your next visit.";
  }
}

function renderCart() {
  const cartBooks = books.filter((book) => cart[book.title]);
  const totalItems = cartBooks.reduce((total, book) => total + cart[book.title], 0);
  const subtotal = cartBooks.reduce((total, book) => total + book.price * cart[book.title], 0);

  cartCount.textContent = totalItems;
  document.querySelector(".cart-link").setAttribute("aria-label", `Shopping cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}`);
  cartItemCount.textContent = `${totalItems} ${totalItems === 1 ? "item" : "items"}`;
  cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  cartTotal.textContent = `$${subtotal.toFixed(2)}`;
  cartEmpty.hidden = totalItems > 0;
  cartContent.hidden = totalItems === 0;
  clearCartButton.hidden = totalItems === 0;

  cartItemsContainer.innerHTML = cartBooks.map((book) => `
    <article class="cart-item">
      <img src="${book.cover}" alt="${book.alt}" loading="lazy">
      <div class="cart-item-info">
        <span class="book-category">${book.category}</span>
        <h3>${book.title}</h3>
        <p>by ${book.author}</p>
        <span class="cart-quantity">Quantity: ${cart[book.title]}</span>
      </div>
      <div class="cart-item-actions">
        <strong>$${(book.price * cart[book.title]).toFixed(2)}</strong>
        <button class="remove-item" type="button" data-title="${book.title}" aria-label="Remove ${book.title} from cart">Remove</button>
      </div>
    </article>
  `).join("");
}

function renderBooks() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const matchingBooks = getMatchingBooks();

  bookGrid.innerHTML = matchingBooks.map((book) => `
    <article class="book-card" data-title="${escapeHtml(book.title)}">
      <div class="cover-wrap">
        <img src="${book.cover}" alt="${book.alt}" loading="lazy">
        <span class="book-category">${book.category}</span>
      </div>
      <div class="book-details">
        <h3 title="${escapeHtml(book.title)}">${highlightTitle(book.title, searchTerm)}</h3>
        <p class="book-author">by ${book.author}</p>
        <div class="book-buy-row">
          <span class="book-price">$${book.price.toFixed(2)}</span>
          <button class="add-cart" type="button" data-title="${escapeHtml(book.title)}" aria-label="Add ${escapeHtml(book.title)} to cart">+</button>
        </div>
      </div>
    </article>
  `).join("");
  emptyMessage.hidden = matchingBooks.length > 0;
  clearSearchButton.hidden = !searchInput.value;
  searchResultsCount.textContent = matchingBooks.length
    ? `Showing ${matchingBooks.length} ${matchingBooks.length === 1 ? "book" : "books"}${categoryFilter.value === "all" ? "" : ` in ${categoryFilter.value}`}.`
    : `No books found${searchTerm ? ` for “${searchInput.value.trim()}”` : ` in ${categoryFilter.value}`}.`;
}

searchInput.addEventListener("input", () => {
  renderBooks();
  renderSearchSuggestions();
});

searchInput.addEventListener("focus", renderSearchSuggestions);

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" && !searchSuggestions.hidden) {
    event.preventDefault();
    setActiveSuggestion(activeSuggestionIndex + 1);
  } else if (event.key === "ArrowUp" && !searchSuggestions.hidden) {
    event.preventDefault();
    setActiveSuggestion(activeSuggestionIndex === -1 ? 0 : activeSuggestionIndex - 1);
  } else if (event.key === "Enter" && !searchSuggestions.hidden) {
    const options = searchSuggestions.querySelectorAll('[role="option"]');
    const selectedOption = options[activeSuggestionIndex === -1 ? 0 : activeSuggestionIndex];
    if (selectedOption) {
      event.preventDefault();
      selectSearchSuggestion(selectedOption.dataset.title);
    }
  } else if (event.key === "Escape") {
    closeSearchSuggestions();
  }
});

searchSuggestions.addEventListener("click", (event) => {
  const option = event.target.closest('[role="option"]');
  if (option) selectSearchSuggestion(option.dataset.title);
});

searchInput.addEventListener("blur", (event) => {
  if (!searchControl.contains(event.relatedTarget)) closeSearchSuggestions();
});

document.addEventListener("click", (event) => {
  if (!searchControl.contains(event.target)) closeSearchSuggestions();
});

clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  renderBooks();
  closeSearchSuggestions();
  searchInput.focus();
});

clearSearchFiltersButton.addEventListener("click", () => {
  searchInput.value = "";
  categoryFilter.value = "all";
  renderBooks();
  closeSearchSuggestions();
  searchInput.focus();
});

categoryFilter.addEventListener("change", () => {
  renderBooks();
  renderSearchSuggestions();
});

bookGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-cart");
  if (!addButton) return;

  const title = addButton.dataset.title;
  cart[title] = (cart[title] || 0) + 1;
  saveCart();
  renderCart();
  addButton.textContent = "✓";
  window.setTimeout(() => {
    if (addButton.isConnected) addButton.textContent = "+";
  }, 800);
});

cartItemsContainer.addEventListener("click", (event) => {
  const removeButton = event.target.closest(".remove-item");
  if (!removeButton) return;

  delete cart[removeButton.dataset.title];
  saveCart();
  renderCart();
});

clearCartButton.addEventListener("click", () => {
  cart = {};
  saveCart();
  renderCart();
});

document.querySelectorAll(".category-tile").forEach((tile) => {
  tile.addEventListener("click", () => {
    categoryFilter.value = tile.dataset.category;
    renderBooks();
    document.querySelector("#books").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelector("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  document.querySelector("#form-feedback").textContent = "Thanks for your message! We’ll be in touch soon.";
  form.reset();
});

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector("#nav-links");
menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  navLinks.classList.toggle("is-open", !isExpanded);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("is-open");
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();
renderBooks();
renderCart();
