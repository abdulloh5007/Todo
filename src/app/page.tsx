import VistaList from "@/components/vista-list";

export default function Home() {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#1e293b]">
      <main className="flex min-h-screen w-full flex-col items-center justify-center p-4">
        <VistaList />
      </main>
    </div>
  );
}
