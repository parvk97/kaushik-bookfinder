import AsyncStorage from "@react-native-async-storage/async-storage";

export type Book = {
  id: string;
  title: string;
  author: string;
  location: string;
  status: "Available" | "Lent";
  createdAt: number;
};

const STORAGE_KEY = "KAUSHIK_BOOKS";

export async function getBooks(): Promise<Book[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveBook(book: Book) {
  const books = await getBooks();
  books.unshift(book);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

export async function clearBooks() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
