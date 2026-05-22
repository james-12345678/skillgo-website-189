import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import BackButton from "@/components/BackButton";
import { ArrowRight, CheckCircle2, Loader2, LogIn } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const Payment = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [amount, setAmount] = useState<string>("");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handlePayment = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount.",
        variant: "destructive",
      });
      return;
    }

    if (!phoneNumber) {
      toast({
        title: "Phone Number Required",
        description: "Please enter your phone number.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch("https://skillgo.africa/staging/api/payment/general-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { "Authorization": `Bearer ${token}` }),
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          phoneNumber: phoneNumber,
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Payment initiation failed: ${response.status} - ${errorData}`);
      }

      const data = await response.json();

      // Redirect to payment provider if checkout URL is provided
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      } else if (data.redirectUri) {
        window.location.href = data.redirectUri;
      } else {
        toast({
          title: "Payment Initiated",
          description: "You will be redirected to complete your payment.",
        });
      }
    } catch (error: any) {
      console.error("Payment error:", error);
      toast({
        title: "Payment Error",
        description: error.message || "Failed to process payment. Please verify the API endpoint is accessible.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 pt-6">
        <BackButton fallbackPath="/" />
      </div>

      {/* Hero Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-logo-blue/5 via-background to-logo-gold/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center rounded-full border border-logo-gold/30 bg-logo-gold/5 px-4 py-2 text-sm font-medium text-logo-gold backdrop-blur-sm mb-6">
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Payment
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-8 bg-gradient-to-r from-logo-blue to-logo-gold bg-clip-text text-transparent leading-tight">
              Complete Your Payment
            </h1>
          </div>
        </div>
      </section>

      {/* Payment Content */}
      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="p-8 rounded-lg bg-white dark:bg-slate-950 border-2 border-logo-gold/20 shadow-lg">
              {!user && !authLoading ? (
                <div className="space-y-6 text-center">
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-logo-blue to-logo-gold bg-clip-text text-transparent">
                    Sign In Required
                  </h2>
                  <p className="text-foreground/80 leading-relaxed">
                    You need to be logged in to proceed with payment. Please sign in to your account.
                  </p>
                  <Button
                    onClick={() => navigate("/signin")}
                    className="w-full bg-gradient-to-r from-logo-blue to-logo-gold hover:from-logo-blue/90 hover:to-logo-gold/90 text-white mt-8 py-6 text-base font-bold"
                  >
                    <LogIn className="mr-2 h-4 w-4" />
                    Sign In
                  </Button>
                  <p className="text-sm text-foreground/70">
                    Don't have an account?{" "}
                    <button
                      onClick={() => navigate("/signup")}
                      className="text-logo-gold hover:text-logo-gold/80 font-semibold"
                    >
                      Sign up here
                    </button>
                  </p>
                </div>
              ) : (
                <div className="space-y-6 text-center">
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-logo-blue to-logo-gold bg-clip-text text-transparent">
                    Ready to Begin Your AI Journey?
                  </h2>
                  <p className="text-foreground/80 leading-relaxed">
                    You've successfully joined the waiting list! Now it's time to secure your spot in the next cohort. Complete your payment to confirm your enrollment in the Skillgo.africa AI Incubator.
                  </p>

                  {!showForm ? (
                    <Button
                      onClick={() => setShowForm(true)}
                      className="w-full bg-gradient-to-r from-logo-gold to-logo-gold hover:from-logo-gold/90 hover:to-logo-gold/90 text-white mt-8 py-6 text-base font-bold"
                    >
                      Pay Now
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <div className="mt-8 p-6 rounded-lg bg-gradient-to-br from-logo-blue/5 to-logo-gold/5 border border-logo-gold/20">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-foreground/70 mb-2">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="Enter your phone number"
                            className="w-full px-4 py-2 border border-logo-gold/30 rounded-lg focus:border-logo-gold/60 focus:outline-none bg-white dark:bg-slate-900 text-foreground"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground/70 mb-2">
                            Amount (Shillings)
                          </label>
                          <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Enter amount"
                            className="w-full px-4 py-2 border border-logo-gold/30 rounded-lg focus:border-logo-gold/60 focus:outline-none bg-white dark:bg-slate-900 text-foreground"
                          />
                        </div>
                        <Button
                          onClick={handlePayment}
                          disabled={isLoading || !amount || !phoneNumber}
                          className="w-full bg-gradient-to-r from-logo-gold to-logo-gold hover:from-logo-gold/90 hover:to-logo-gold/90 text-white py-6 text-base font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              Proceed to Payment
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </>
                          )}
                        </Button>
                        <Button
                          onClick={() => {
                            setShowForm(false);
                            setAmount("");
                            setPhoneNumber("");
                          }}
                          variant="outline"
                          className="w-full"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-foreground/60 mt-6">
                    Your payment is secure and encrypted.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Payment;
