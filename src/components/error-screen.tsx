interface ErrorScreenProps {
  message: string;
}

export function ErrorScreen({ message }: ErrorScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-red-800 max-w-md">
        <h2 className="text-lg font-semibold mb-2">Authentication Error</h2>
        <p>{message}</p>
      </div>
    </div>
  );
}