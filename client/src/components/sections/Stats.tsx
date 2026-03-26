export function Stats() {
  const stats = [
    { number: "50,000+", label: "Indian Companies" },
    { number: "100M+", label: "Deals Closed" },
    { number: "$100M+", label: "Revenue Tracked" },
    { number: "#1", label: "CRM Leader" }
  ];

  return (
    <section className="py-16 bg-muted/20">
      <div className="w-full px-4 md:px-6 lg:px-10">
        <div className="grid md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center" data-testid={`stat-${stat.label.toLowerCase().replace(/ /g, '-')}`}>
              <p className="text-5xl font-semibold text-primary mb-2">{stat.number}</p>
              <p className="text-muted-foreground text-base">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
