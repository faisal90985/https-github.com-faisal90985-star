
export interface Post {
  postId: string;
  title: string;
  description: string;
  userId: string;
}

export interface User {
  userId: string;
  pinHash: string; // The pin is stored as a hash
}
