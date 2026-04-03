import TicketForm from "@/components/ticket-form";

export default function NewTicketPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Submit a Ticket</h1>
        <p className="text-sm text-gray-500">Describe your issue. Our AI will categorize it automatically.</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <TicketForm />
      </div>
    </div>
  );
}
