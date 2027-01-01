export default function Loading() {
  return (
    <div className="px-5 py-16 lg:px-8">
      <div className="h-4 w-24 bg-line" />
      <div className="mt-6 h-16 w-2/3 max-w-md bg-line" />
      <div className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="aspect-[4/5] bg-line" />
        ))}
      </div>
    </div>
  );
}
