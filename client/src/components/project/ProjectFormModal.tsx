
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

import Modal from "../common/Modal";

import {
  PROJECT_PRIORITIES,
  type AuthUser,
  type ProjectFormData,
  type CreateProjectRequest,
  type ProjectDetails,
} from "../../types/types";

interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateProjectRequest) => void;
  users: AuthUser[];
  project?: ProjectDetails | null;
}

interface ProjectFormState extends ProjectFormData {
  ownerId: string;
  memberIds: string[];
}

interface FormErrors {
  name?: string;
  description?: string;
  priority?: string;
  startDate?: string;
  dueDate?: string;
  ownerId?: string;
  memberIds?: string;
}

const initialFormData: ProjectFormState = {
  name: "",
  description: "",
  priority: "medium",
  startDate: "",
  dueDate: "",
  ownerId: "",
  memberIds: [],
};

const ProjectFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  users,
  project,
}: ProjectFormModalProps) => {
  const [formData, setFormData] =
    useState<ProjectFormState>(initialFormData);

  const [errors, setErrors] = useState<FormErrors>({});

  const isEditMode = Boolean(project);

  useEffect(() => {
    if (!isOpen) return;

    setFormData(
      project
        ? {
          name: project.name,
          description: project.description,
          priority: project.priority,
          startDate: project.startDate.slice(0, 10),
          dueDate: project.dueDate.slice(0, 10),

          ownerId: project.owner?._id ?? "",

          memberIds: project.members?.map(
            (member) => member._id
          ) ?? [],
        }
        : initialFormData
    );

    setErrors({});
  }, [isOpen, project]);

  // Validate a date without relying on HTML validation.
  const isValidDate = (value: string): boolean => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const [year, month, day] = value.split("-").map(Number);

    const date = new Date(Date.UTC(year, month - 1, day));

    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Name validation
    const name = formData.name.trim();

    if (!name) {
      newErrors.name = "Project name is required.";
    } else if (name.length < 3) {
      newErrors.name = "Project name must contain at least 3 characters.";
    } else if (name.length > 100) {
      newErrors.name = "Project name cannot exceed 100 characters.";
    }

    // Description validation
    const description = formData.description.trim();

    if (!description) {
      newErrors.description = "Project description is required.";
    }

    // Priority validation
    if (
      !PROJECT_PRIORITIES.some(
        (priority) => priority === formData.priority
      )
    ) {
      newErrors.priority = "Please select a valid priority.";
    }

    // Start date validation
    if (!formData.startDate) {
      newErrors.startDate = "Start date is required.";
    } else if (!isValidDate(formData.startDate)) {
      newErrors.startDate = "Please enter a valid start date.";
    }

    // Due date validation
    if (!formData.dueDate) {
      newErrors.dueDate = "Due date is required.";
    } else if (!isValidDate(formData.dueDate)) {
      newErrors.dueDate = "Please enter a valid due date.";
    } else if (
      isValidDate(formData.startDate) &&
      formData.dueDate < formData.startDate
    ) {
      newErrors.dueDate = "Due date cannot be earlier than the start date.";
    }

    // Owner validation
    if (!formData.ownerId) {
      newErrors.ownerId = "Please select a project owner.";
    } else if (!users.some((user) => user.id === formData.ownerId)) {
      newErrors.ownerId = "Selected project owner is invalid.";
    }

    // Contributor validation
    if (!Array.isArray(formData.memberIds)) {
      newErrors.memberIds = "Invalid contributor selection.";
    } else {
      const uniqueMemberIds = new Set(formData.memberIds);

      if (uniqueMemberIds.size !== formData.memberIds.length) {
        newErrors.memberIds = "Duplicate contributors are not allowed.";
      } else if (
        formData.memberIds.some(
          (id) =>
            !users.some((user) => user.id === id) ||
            id === formData.ownerId
        )
      ) {
        newErrors.memberIds =
          "Contributors must be valid users and cannot include the owner.";
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));
  };

  const handleOwnerChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const ownerId = event.target.value;

    setFormData((prev) => ({
      ...prev,
      ownerId,
      memberIds: prev.memberIds.filter((id) => id !== ownerId),
    }));

    setErrors((prev) => ({
      ...prev,
      ownerId: undefined,
      memberIds: undefined,
    }));
  };

  const handleMemberChange = (userId: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      memberIds: checked
        ? [...prev.memberIds, userId]
        : prev.memberIds.filter((id) => id !== userId),
    }));

    setErrors((prev) => ({
      ...prev,
      memberIds: undefined,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) return;

    onSubmit({
      name: formData.name.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      startDate: formData.startDate,
      dueDate: formData.dueDate,
      ownerId: formData.ownerId,
      memberIds: [...formData.memberIds],
    });
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary-light";

  const errorClass = "mt-1 text-xs text-cancelled";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? "Edit Project" : "Create New Project"}
      description={
        isEditMode
          ? "Update project information and assignments."
          : "Create a project and assign its owner and contributors."
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>

        {/* Project name */}
        <div>
          <label
            htmlFor="project-name"
            className="mb-1.5 block text-sm font-medium text-text-primary"
          >
            Project Name
          </label>

          <input
            id="project-name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter project name"
            maxLength={150}
            className={inputClass}
          />

          {errors.name && (
            <p className={errorClass}>{errors.name}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="project-description"
            className="mb-1.5 block text-sm font-medium text-text-primary"
          >
            Description
          </label>

          <textarea
            id="project-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe what this project is about..."
            rows={3}
            className={`${inputClass} resize-none`}
          />

          {errors.description && (
            <p className={errorClass}>{errors.description}</p>
          )}
        </div>

        {/* Priority */}
        <div>
          <label
            htmlFor="project-priority"
            className="mb-1.5 block text-sm font-medium text-text-primary"
          >
            Priority
          </label>

          <select
            id="project-priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className={inputClass}
          >
            {PROJECT_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority.charAt(0).toUpperCase() + priority.slice(1)}
              </option>
            ))}
          </select>

          {errors.priority && (
            <p className={errorClass}>{errors.priority}</p>
          )}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="project-start-date"
              className="mb-1.5 block text-sm font-medium text-text-primary"
            >
              Start Date
            </label>

            <input
              id="project-start-date"
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              className={inputClass}
            />

            {errors.startDate && (
              <p className={errorClass}>{errors.startDate}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="project-due-date"
              className="mb-1.5 block text-sm font-medium text-text-primary"
            >
              Due Date
            </label>

            <input
              id="project-due-date"
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              className={inputClass}
            />

            {errors.dueDate && (
              <p className={errorClass}>{errors.dueDate}</p>
            )}
          </div>
        </div>

        {/* Project owner */}
        <div>
          <label
            htmlFor="project-owner"
            className="mb-1.5 block text-sm font-medium text-text-primary"
          >
            Project Owner
          </label>

          <select
            id="project-owner"
            value={formData.ownerId}
            onChange={handleOwnerChange}
            className={inputClass}
          >
            <option value="">Select project owner</option>

            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>

          {errors.ownerId && (
            <p className={errorClass}>{errors.ownerId}</p>
          )}

          <p className="mt-1 text-xs text-text-muted">
            The owner can manage the project and its assignments.
          </p>
        </div>

        {/* Contributors */}
        <div>
          <label className="mb-2 block text-sm font-medium text-text-primary">
            Contributors
          </label>

          <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
            {users.length === 0 ? (
              <p className="text-sm text-text-muted">
                No users available.
              </p>
            ) : (
              users.map((user) => {
                const isOwner = user.id === formData.ownerId;
                const isSelected = formData.memberIds.includes(user.id);

                return (
                  <label
                    key={user.id}
                    className={`flex items-center gap-3 rounded-md p-2 ${isOwner
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer hover:bg-accent-light"
                      }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={isOwner}
                      onChange={(event) =>
                        handleMemberChange(user.id, event.target.checked)
                      }
                      className="h-4 w-4 accent-primary"
                    />

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-text-primary">
                        {user.name}
                        {isOwner && (
                          <span className="ml-2 text-xs text-text-muted">
                            (Owner)
                          </span>
                        )}
                      </span>

                      <span className="block truncate text-xs text-text-secondary">
                        {user.email}
                      </span>
                    </span>
                  </label>
                );
              })
            )}
          </div>

          {errors.memberIds && (
            <p className={errorClass}>{errors.memberIds}</p>
          )}

          <p className="mt-1 text-xs text-text-muted">
            {formData.memberIds.length} contributor(s) selected.
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 border-t border-border pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text-secondary transition hover:bg-accent-light"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            {isEditMode ? "Save Changes" : "Create Project"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProjectFormModal;
