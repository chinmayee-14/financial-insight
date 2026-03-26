import { Footer } from "@/components/layout/Footer";
import { AIAgents as AIAgentsContent } from "./AIAgents";

export default function AIAgentsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
            <main className="flex-grow pt-20">
        <AIAgentsContent />
      </main>
      <Footer />
    </div>
  );
}
