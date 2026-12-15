import { getDeanDepartments } from '@/actions/dean.actions';

export async function getDeanDepartmentSelection(departmentId: number | null) {
  const departments = await getDeanDepartments();
  const selected = departments.find(({ id }) => id === departmentId);
  return departmentId !== null && !selected ? null : { departments, selected };
}
