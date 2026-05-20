import { Heart } from "lucide-react";
import { Link } from "react-router-dom";

export default function Wishlist() {
  return (
    <section className="empty-state">
      <Heart size={42} />
      <h1>Your wishlist is waiting</h1>
      <p>Save products while shopping and come back to them later.</p>
      <Link className="btn btn-primary" to="/">Explore products</Link>
    </section>
  );
}
