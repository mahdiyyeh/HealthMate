import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Video, FileText, ExternalLink } from "lucide-react";

const Resources = () => (
  <div className="min-h-screen flex flex-col bg-background">
    <Header />
    <main className="flex-1 container py-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">Resources</h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { title: "Study Guides", icon: BookOpen, desc: "Academic resources and study tips" },
          { title: "Video Tutorials", icon: Video, desc: "Learn how to use HealthMate" },
          { title: "Wellness Articles", icon: FileText, desc: "Mental and physical health resources" },
        ].map((item) => (
          <Card key={item.title} className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardHeader>
              <item.icon className="h-8 w-8 text-primary mb-2" />
              <CardTitle className="text-lg">{item.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">{item.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
    <Footer />
  </div>
);

export default Resources;
