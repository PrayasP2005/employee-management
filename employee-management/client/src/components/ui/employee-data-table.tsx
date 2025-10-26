import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Search, Eye, Filter, Users, ArrowUpDown } from "lucide-react";
import { getInitials, getStatusBadgeClasses } from "../../lib/utils";
import type { Employee } from "@shared/schema";

type FilterStatus = "all" | "present" | "absent" | "leave";
type SortField = "name" | "department" | "position";
type SortDirection = "asc" | "desc";

interface EmployeeDataTableProps {
  onViewEmployee: (employeeId: number) => void;
}

export function EmployeeDataTable({ onViewEmployee }: EmployeeDataTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const { data: employees = [], isLoading } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const filteredAndSortedEmployees = useMemo(() => {
    let filtered = employees;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (employee) =>
          employee.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          employee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          employee.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
          employee.position.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      const statusMap = {
        present: "Present",
        absent: "Absent",
        leave: "Leave",
      };
      filtered = filtered.filter(
        (employee) => employee.status === statusMap[statusFilter]
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: string;
      let bValue: string;

      switch (sortField) {
        case "name":
          aValue = a.fullName;
          bValue = b.fullName;
          break;
        case "department":
          aValue = a.department;
          bValue = b.department;
          break;
        case "position":
          aValue = a.position;
          bValue = b.position;
          break;
        default:
          aValue = a.fullName;
          bValue = b.fullName;
      }

      if (sortDirection === "asc") {
        return aValue.localeCompare(bValue);
      } else {
        return bValue.localeCompare(aValue);
      }
    });

    return filtered;
  }, [employees, searchQuery, statusFilter, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getFilterButtonClasses = (filter: FilterStatus) => {
    const baseClasses = "px-3 py-1.5 text-sm rounded-md transition-colors";
    if (statusFilter === filter) {
      return `${baseClasses} bg-[#043861] text-white`;
    }
    return `${baseClasses} bg-gray-100 text-gray-700 hover:bg-gray-200`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Employee Directory
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg animate-pulse">
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-[#043861]">
          <Users className="w-5 h-5" />
          Employee Directory
        </CardTitle>
        
        {/* Search and Filters */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search employees..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <button
              onClick={() => setStatusFilter("all")}
              className={getFilterButtonClasses("all")}
            >
              All ({employees.length})
            </button>
            <button
              onClick={() => setStatusFilter("present")}
              className={getFilterButtonClasses("present")}
            >
              Present ({employees.filter(e => e.status === "Present").length})
            </button>
            <button
              onClick={() => setStatusFilter("absent")}
              className={getFilterButtonClasses("absent")}
            >
              Absent ({employees.filter(e => e.status === "Absent").length})
            </button>
            <button
              onClick={() => setStatusFilter("leave")}
              className={getFilterButtonClasses("leave")}
            >
              On Leave ({employees.filter(e => e.status === "Leave").length})
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {filteredAndSortedEmployees.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">No employees found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Table Header */}
            <div className="hidden lg:grid lg:grid-cols-6 gap-4 px-4 py-2 bg-gray-50 rounded-lg text-sm font-medium text-gray-600">
              <button
                onClick={() => handleSort("name")}
                className="flex items-center gap-1 text-left hover:text-gray-900"
              >
                Employee
                <ArrowUpDown className="w-3 h-3" />
              </button>
              <button
                onClick={() => handleSort("department")}
                className="flex items-center gap-1 text-left hover:text-gray-900"
              >
                Department
                <ArrowUpDown className="w-3 h-3" />
              </button>
              <button
                onClick={() => handleSort("position")}
                className="flex items-center gap-1 text-left hover:text-gray-900"
              >
                Position
                <ArrowUpDown className="w-3 h-3" />
              </button>
              <div>Status</div>
              <div>Employee ID</div>
              <div>Actions</div>
            </div>

            {/* Employee Rows */}
            {filteredAndSortedEmployees.map((employee) => (
              <div
                key={employee.id}
                className="grid grid-cols-1 lg:grid-cols-6 gap-4 p-4 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
              >
                {/* Employee Info */}
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-[#043861] text-white rounded-full flex items-center justify-center text-sm font-medium">
                    {getInitials(employee.fullName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {employee.fullName}
                    </p>
                    <p className="text-sm text-gray-500 truncate">
                      {employee.email}
                    </p>
                  </div>
                </div>

                {/* Department */}
                <div className="lg:flex lg:items-center">
                  <span className="lg:hidden font-medium text-gray-600 mr-2">Department:</span>
                  <span className="text-sm text-gray-900">{employee.department}</span>
                </div>

                {/* Position */}
                <div className="lg:flex lg:items-center">
                  <span className="lg:hidden font-medium text-gray-600 mr-2">Position:</span>
                  <span className="text-sm text-gray-900">{employee.position}</span>
                </div>

                {/* Status */}
                <div className="lg:flex lg:items-center">
                  <span className="lg:hidden font-medium text-gray-600 mr-2">Status:</span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadgeClasses(
                      employee.status
                    )}`}
                  >
                    {employee.status}
                  </span>
                </div>

                {/* Employee ID */}
                <div className="lg:flex lg:items-center">
                  <span className="lg:hidden font-medium text-gray-600 mr-2">ID:</span>
                  <span className="text-sm text-gray-900 font-mono">
                    {employee.employeeId}
                  </span>
                </div>

                {/* Actions */}
                <div className="lg:flex lg:items-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewEmployee(employee.id)}
                    className="text-[#043861] border-[#043861] hover:bg-[#043861] hover:text-white"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}