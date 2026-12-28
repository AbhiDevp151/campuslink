import { useEffect, useState } from "react";
import api from "../../api/axios";
import { Award, Building2, Calendar, Sparkles } from "lucide-react";

const Offers = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/applications/my")
      .then((res) => setOffers(res.data.filter((a) => a.status === "Offered")))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center text-slate-600 dark:text-slate-300">
        Loading Offers...
      </div>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-7 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Your Placement Offers
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Official offers extended through CampusLink.
        </p>
      </div>

      {offers.length === 0 ? (
        <div className="glass-shell rounded-3xl p-12 text-center space-y-2">
          <Award className="w-10 h-10 text-teal-600 dark:text-teal-400 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            No offers yet
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Keep applying and tracking your rounds—your offers will appear here!
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {offers.map((offer) => (
            <div
              key={offer._id}
              className="glass-shell rounded-3xl p-6 space-y-4 border-2 border-emerald-200/80 dark:border-emerald-800/60"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="w-3.5 h-3.5" /> Offer Extended
                </span>
                <span className="text-xl font-bold text-teal-700 dark:text-teal-400">
                  {offer.offerDetails?.packageLpa || offer.drive?.ctcLpa} LPA
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-teal-700 text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {offer.drive?.companyName}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {offer.drive?.role}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {offer.offerDetails?.issuedAt
                    ? new Date(offer.offerDetails.issuedAt).toLocaleDateString()
                    : new Date(offer.updatedAt).toLocaleDateString()}
                </span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Verified by TPO
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default Offers;