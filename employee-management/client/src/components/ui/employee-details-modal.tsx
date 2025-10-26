import React from "react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./dialog";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { insertEmployeeSchema, type Employee, type InsertEmployee } from "@shared/schema";
import { apiRequest } from "../../lib/queryClient";
import { getInitials, getStatusBadgeClasses } from "../../lib/utils";
import {
  User,
  Mail,
  Phone,
  Building,
  Briefcase,
  Calendar,
  UserCheck,
  Edit,
  Save,
  X,
  Trash2,
  Clock,
} from "lucide-react";

interface EmployeeDetailsModalProps {
  employeeId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EmployeeDetailsModal({ employeeId, isOpen, onClose }: EmployeeDetailsModalProps) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: employee, isLoading } = useQuery<Employee>({
    queryKey: ["/api/employees", employeeId],
    enabled: !!employeeId && isOpen,
  });

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<InsertEmployee>({
    resolver: zodResolver(insertEmployeeSchema),
  });

  // Set form values when employee data loads
  React.useEffect(() => {
    if (employee && isEditing) {
      reset({
        fullName: employee.fullName,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        position: employee.position,
        status: employee.status as "Present" | "Absent" | "Leave",
        hireDate: employee.hireDate,
        manager: employee.manager || "",
      });
    }
  }, [employee, isEditing, reset]);

  const updateEmployeeMutation = useMutation({
    mutationFn: async (data: Partial<Employee>) => {
      const response = await apiRequest(`/api/employees/${employeeId}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/employees/stats/dashboard"] });
      setIsEditing(false);
    },
  });

  const deleteEmployeeMutation = useMutation({
    mutationFn: async () => {
      await apiRequest(`/api/employees/${employeeId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/employees/stats/dashboard"] });
      onClose();
    },
  });

  const onSubmit = (data: InsertEmployee) => {
    updateEmployeeMutation.mutate(data);
  };

  const handleDelete = () => {
    deleteEmployeeMutation.mutate();
  };

  const departments = [
    "Human Resources",
    "Information Technology",
    "Finance",
    "Marketing",
    "Operations",
    "Sales",
    "Customer Service",
    "Legal",
    "Research & Development",
  ];

  const positions = [
    "Manager",
    "Senior Developer",
    "Developer",
    "Analyst",
    "Specialist",
    "Coordinator",
    "Assistant",
    "Director",
    "Executive",
    "Intern",
  ];

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#043861]">
            <User className="w-5 h-5" />
            Employee Details
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : employee ? (
          <div className="space-y-6">
            {/* Employee Header */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-[#043861] text-white rounded-full flex items-center justify-center text-xl font-bold">
                    {getInitials(employee.fullName)}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900">{employee.fullName}</h3>
                    <p className="text-gray-600">{employee.position}</p>
                    <p className="text-sm text-gray-500">{employee.department}</p>
                    <div className="mt-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadgeClasses(
                          employee.status
                        )}`}
                      >
                        {employee.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    {!isEditing ? (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsEditing(true)}
                          className="text-[#043861] border-[#043861]"
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowDeleteConfirm(true)}
                          className="text-red-600 border-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          Delete
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          onClick={handleSubmit(onSubmit)}
                          disabled={updateEmployeeMutation.isPending}
                          className="bg-[#043861] hover:bg-[#032A45]"
                        >
                          <Save className="w-4 h-4 mr-1" />
                          Save
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsEditing(false)}
                        >
                          <X className="w-4 h-4 mr-1" />
                          Cancel
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Employee Information */}
            {isEditing ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Edit Employee Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                          id="fullName"
                          {...register("fullName")}
                        />
                        {errors.fullName && (
                          <p className="text-sm text-red-600">{errors.fullName.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          {...register("email")}
                        />
                        {errors.email && (
                          <p className="text-sm text-red-600">{errors.email.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          {...register("phone")}
                        />
                        {errors.phone && (
                          <p className="text-sm text-red-600">{errors.phone.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="department">Department</Label>
                        <Select onValueChange={(value) => setValue("department", value)}>
                          <SelectTrigger>
                            <SelectValue placeholder={employee.department} />
                          </SelectTrigger>
                          <SelectContent>
                            {departments.map((dept) => (
                              <SelectItem key={dept} value={dept}>
                                {dept}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="position">Position</Label>
                        <Select onValueChange={(value) => setValue("position", value)}>
                          <SelectTrigger>
                            <SelectValue placeholder={employee.position} />
                          </SelectTrigger>
                          <SelectContent>
                            {positions.map((pos) => (
                              <SelectItem key={pos} value={pos}>
                                {pos}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>
                        <Select
                          onValueChange={(value) => setValue("status", value as "Present" | "Absent" | "Leave")}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={employee.status} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Present">Present</SelectItem>
                            <SelectItem value="Absent">Absent</SelectItem>
                            <SelectItem value="Leave">On Leave</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="hireDate">Hire Date</Label>
                        <Input
                          id="hireDate"
                          type="date"
                          {...register("hireDate")}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="manager">Manager</Label>
                        <Input
                          id="manager"
                          {...register("manager")}
                        />
                      </div>
                    </div>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Contact Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      Contact Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium">{employee.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium">{employee.phone}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Work Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      Work Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Building className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Department</p>
                        <p className="font-medium">{employee.department}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Briefcase className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Position</p>
                        <p className="font-medium">{employee.position}</p>
                      </div>
                    </div>
                    {employee.manager && (
                      <div className="flex items-center gap-3">
                        <UserCheck className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-500">Manager</p>
                          <p className="font-medium">{employee.manager}</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Employment Details */}
                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Employment Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Hire Date</p>
                        <p className="font-medium">{employee.hireDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Employee ID</p>
                        <p className="font-medium font-mono">{employee.employeeId}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Weekly Hours</p>
                        <p className="font-medium">{employee.weekHours || "0"} hrs</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Delete Confirmation */}
            {showDeleteConfirm && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Trash2 className="w-5 h-5 text-red-600" />
                    <h4 className="font-semibold text-red-900">Delete Employee</h4>
                  </div>
                  <p className="text-red-800 mb-4">
                    Are you sure you want to delete {employee.fullName}? This action cannot be undone.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleDelete}
                      disabled={deleteEmployeeMutation.isPending}
                    >
                      {deleteEmployeeMutation.isPending ? "Deleting..." : "Yes, Delete"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowDeleteConfirm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500">Employee not found</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}