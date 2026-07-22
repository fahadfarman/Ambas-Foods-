import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const leaveApplicationSchema = z
  .object({
    leaveType: z.enum(["sick", "casual", "annual", "emergency"]),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    reason: z.string().min(10, "Please provide a more detailed reason (min 10 characters)"),
  })
  .refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });

export const employeeFormSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7, "Enter a valid phone number"),
  employeeId: z.string().min(1, "Employee ID is required"),
  departmentId: z.string().nullable(),
  designationId: z.string().nullable(),
  joiningDate: z.string().min(1, "Joining date is required"),
  salary: z.number().nonnegative().nullable(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type LeaveApplicationFormValues = z.infer<typeof leaveApplicationSchema>;
export type EmployeeFormValues = z.infer<typeof employeeFormSchema>;
