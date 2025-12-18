import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Help = () => (
  <div className="min-h-screen flex flex-col bg-background">
    <Header />
    <main className="flex-1 container py-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">Help Center</h1>
      <div className="max-w-2xl space-y-6">
        <Card>
          <CardHeader><CardTitle>Getting Started</CardTitle></CardHeader>
          <CardContent className="text-muted-foreground">Learn how to set up your account and start using HealthMate's features.</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Managing Your Timetable</CardTitle></CardHeader>
          <CardContent className="text-muted-foreground">Tips for organizing your class schedule and deadlines.</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Need More Help?</CardTitle></CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">Can't find what you're looking for?</p>
            <Link to="/contact"><Button>Contact Support</Button></Link>
          </CardContent>
        </Card>
      </div>
    </main>
    <Footer />
  </div>
);

export default Help;
