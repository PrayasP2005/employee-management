import { useState } from "react";
import { NavigationHeader } from "../components/ui/navigation-header";
import { StatisticsDashboard } from "../components/ui/statistics-dashboard";
import { EmployeeDataTable } from "../components/ui/employee-data-table";
import { EmployeeRegistrationForm } from "../components/ui/employee-registration-form";
import { EmployeeDetailsModal } from "../components/ui/employee-details-modal";

export default function Dashboard() {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const handleViewEmployee = (employeeId: number) => {
    setSelectedEmployeeId(employeeId);
    setIsDetailsModalOpen(true);
  };

  const handleCloseDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setSelectedEmployeeId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <NavigationHeader />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        <StatisticsDashboard />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <EmployeeDataTable onViewEmployee={handleViewEmployee} />
          </div>
          
          <div className="lg:col-span-1">
            <EmployeeRegistrationForm />
          </div>
        </div>
      </main>

      <EmployeeDetailsModal
        employeeId={selectedEmployeeId}
        isOpen={isDetailsModalOpen}
        onClose={handleCloseDetailsModal}
      />
    </div>
  );
}