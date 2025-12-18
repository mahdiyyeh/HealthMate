import Header from "@/components/Header";
import Footer from "@/components/Footer";

const pages = {
  FAQ: { title: "FAQ", content: "Frequently asked questions about HealthMate will be displayed here." },
  Privacy: { title: "Privacy Policy", content: "Our privacy policy details will be displayed here." },
  Terms: { title: "Terms of Service", content: "Our terms of service will be displayed here." },
  Contact: { title: "Contact Support", content: "Contact form and support information will be displayed here." },
};

export const FAQ = () => <PageTemplate {...pages.FAQ} />;
export const Privacy = () => <PageTemplate {...pages.Privacy} />;
export const Terms = () => <PageTemplate {...pages.Terms} />;
export const Contact = () => <PageTemplate {...pages.Contact} />;

const PageTemplate = ({ title, content }: { title: string; content: string }) => (
  <div className="min-h-screen flex flex-col bg-background">
    <Header />
    <main className="flex-1 container py-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">{title}</h1>
      <div className="max-w-2xl">
        <p className="text-muted-foreground">{content}</p>
      </div>
    </main>
    <Footer />
  </div>
);

export default PageTemplate;
