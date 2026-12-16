import AdminLayout from "./AdminLayout";
import GrievanceList from "./GrievanceList";

export default function AdminPage() {
  return (
    <AdminLayout eyebrow="Admin" title="Reported issues">
      <GrievanceList canDelete />
    </AdminLayout>
  );
}
