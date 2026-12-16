import { useAuth } from "../context/AuthContext";
import AdminLayout from "./AdminLayout";
import GrievanceList from "./GrievanceList";

export default function DepartmentPage() {
  const { user } = useAuth();

  return (
    <AdminLayout
      eyebrow={user?.department}
      title="Complaints for your department"
    >
      <GrievanceList canDelete={false} />
    </AdminLayout>
  );
}
