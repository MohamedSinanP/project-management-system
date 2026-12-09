import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Layers, LogOut, Plus, UserRound } from "lucide-react";
import { toast } from "sonner";

import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { logoutUser } from "../redux/slices/auth.slice";
import ProjectStatics from "../components/project/ProjectStats";
import ProjectToolbar from "../components/project/ProjectToolbar";
import ProjectTable from "../components/project/ProjectTable";
import ProjectFormModal from "../components/project/ProjectFormModal";
import ProjectDetailsModal from "../components/project/ProjectDetailsModal";
import ConfirmDialog from "../components/common/ConfirmDialog";

import { getAllUsersApi } from "../apis/auth.api";

import {
  getMyProjectsApi,
  getProjectByIdApi,
  createProjectApi,
  updateProjectApi,
  deleteProjectApi,
} from "../apis/project.api";

import type {
  Project,
  ProjectDetails,
  AuthUser,
  CreateProjectRequest,
  ProjectStatus,
  ProjectPagination,
  ProjectStats,
  ProjectPriority,
} from "../types/types";

const INITIAL_STATS: ProjectStats = {
  totalProjects: 0,
  activeProjects: 0,
  completedProjects: 0,
  pendingProjects: 0,
};

const ProjectDashboard = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const user = useAppSelector((state) => state.auth.user);

  // Project data
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<ProjectStats>(INITIAL_STATS);

  // User directory
  const [users, setUsers] = useState<AuthUser[]>([]);

  // Loading states
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Search and filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState<
    ProjectStatus | "all"
  >("all");

  const [priorityFilter, setPriorityFilter] = useState<
    ProjectPriority | "all"
  >("all");

  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [pagination, setPagination] =
    useState<ProjectPagination | null>(null);

  // Used to trigger project list refreshes
  const [reloadKey, setReloadKey] = useState(0);

  // Project form modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedProject, setSelectedProject] =
    useState<ProjectDetails | null>(null);

  // Delete confirmation
  const [projectToDelete, setProjectToDelete] =
    useState<Project | null>(null);

  // Logout confirmation
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] =
    useState(false);

  const [viewingProject, setViewingProject] =
    useState<ProjectDetails | null>(null);
  // --------------------------------------------------
  // FETCH USERS
  // --------------------------------------------------

  const fetchUsers = async (): Promise<AuthUser[] | null> => {
    try {
      const response = await getAllUsersApi();

      const latestUsers = response.data.users;

      setUsers(latestUsers);

      return latestUsers;
    } catch {
      toast.error("Failed to load users.");
      return null;
    }
  };

  // --------------------------------------------------
  // SEARCH DEBOUNCE
  // --------------------------------------------------

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // --------------------------------------------------
  // FETCH PROJECTS
  // --------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchProjects = async () => {
      try {
        setIsLoading(true);

        const result = await getMyProjectsApi({
          page,
          limit,
          search: debouncedSearch || undefined,
          status: statusFilter === "all" ? undefined : statusFilter,
          priority:
            priorityFilter === "all" ? undefined : priorityFilter,
        });

        if (!isMounted) return;

        // If the current page no longer exists,
        // navigate to the last available page.
        if (
          page > 1 &&
          result.projects.length === 0 &&
          page > result.pagination.totalPages
        ) {
          setPage(result.pagination.totalPages || 1);
          return;
        }

        setProjects(result.projects);
        setPagination(result.pagination);
        setStats(result.stats);
      } catch (error: unknown) {
        console.error("Fetch projects error:", error);

        if (isMounted) {
          toast.error("Failed to load projects.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchProjects();

    return () => {
      isMounted = false;
    };
  }, [page, limit, debouncedSearch, statusFilter, priorityFilter, reloadKey]);

  // --------------------------------------------------
  // SEARCH AND FILTER HANDLERS
  // --------------------------------------------------

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: ProjectStatus | "all") => {
    setStatusFilter(value);
    setPage(1);
  };

  const handlePriorityChange = (value: ProjectPriority | "all") => {
    setPriorityFilter(value);
    setPage(1);
  };

  const handleLimitChange = (value: number) => {
    setLimit(value);
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setPage(1);
  };
  // --------------------------------------------------
  // OPEN CREATE MODAL
  // --------------------------------------------------

  const handleCreate = async () => {
    // Fetch the latest registered users before opening the form.
    const latestUsers = await fetchUsers();

    if (!latestUsers) return;

    setSelectedProject(null);
    setIsFormOpen(true);
  };

  // --------------------------------------------------
  // OPEN EDIT MODAL
  // --------------------------------------------------

  const handleEdit = async (project: Project) => {
    try {
      // Fetch users and project details together.
      const [projectDetails, latestUsers] = await Promise.all([
        getProjectByIdApi(project.publicId),
        fetchUsers(),
      ]);

      if (!latestUsers) return;

      setSelectedProject(projectDetails);
      setIsFormOpen(true);
    } catch {
      toast.error("Failed to load project details.");
    }
  };

  // --------------------------------------------------
  // CLOSE PROJECT FORM
  // --------------------------------------------------

  const handleCloseForm = () => {
    if (isSubmitting) return;

    setIsFormOpen(false);
    setSelectedProject(null);
  };

  // --------------------------------------------------
  // CREATE / UPDATE PROJECT
  // --------------------------------------------------

  const handleFormSubmit = async (data: CreateProjectRequest) => {
    try {
      setIsSubmitting(true);

      if (selectedProject) {
        await updateProjectApi(selectedProject.publicId, data);

        toast.success("Project updated successfully.");
      } else {
        await createProjectApi(data);

        setPage(1);

        toast.success("Project created successfully.");
      }

      setIsFormOpen(false);
      setSelectedProject(null);

      setReloadKey((previous) => previous + 1);
    } catch (error: unknown) {
      console.error("Project form submission error:", error);

      const fallbackMessage = selectedProject
        ? "Failed to update project."
        : "Failed to create project.";

      const errorMessage = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message ?? fallbackMessage
        : fallbackMessage;

      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --------------------------------------------------
  // DELETE PROJECT
  // --------------------------------------------------

  const handleDelete = async () => {
    if (!projectToDelete) return;

    try {
      setIsDeleting(true);

      await deleteProjectApi(projectToDelete.publicId);

      toast.success("Project deleted successfully.");

      setProjectToDelete(null);

      // Refresh projects, pagination, and statistics.
      setReloadKey((previous) => previous + 1);
    } catch {
      toast.error("Failed to delete project.");
    } finally {
      setIsDeleting(false);
    }
  };

  // --------------------------------------------------
  // VIEW PROJECT
  // --------------------------------------------------

  const handleView = async (project: Project) => {
    try {
      const projectDetails = await getProjectByIdApi(project.publicId);

      setViewingProject(projectDetails);
    } catch (error: unknown) {
      console.error("Fetch project details error:", error);

      const errorMessage = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message ?? "Failed to load project details."
        : "Failed to load project details.";

      toast.error(errorMessage);
    }
  };
  // --------------------------------------------------
  // PAGINATION HANDLERS
  // --------------------------------------------------

  const handlePreviousPage = () => {
    setPage((previous) => Math.max(1, previous - 1));
  };

  const handleNextPage = () => {
    if (!pagination?.hasNextPage) return;

    setPage((previous) => previous + 1);
  };

  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------

  const handleLogout = async (): Promise<void> => {
    try {
      setIsLoggingOut(true);

      await dispatch(logoutUser());

      navigate("/login", { replace: true });
    } finally {
      setIsLoggingOut(false);
      setIsLogoutDialogOpen(false);
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-sm shadow-primary/20">
              <Layers size={20} className="text-white" />
            </div>

            <span className="text-lg font-bold tracking-tight text-text-primary">
              DoneTogether
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-text-primary">
                {user?.name ?? "User"}
              </p>

              <p className="text-xs text-text-secondary">
                My Workspace
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-light text-primary">
              <UserRound size={19} />
            </div>

            <button
              type="button"
              onClick={() => setIsLogoutDialogOpen(true)}
              title="Logout"
              aria-label="Logout"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary transition hover:bg-accent-light hover:text-cancelled"
            >
              <LogOut size={19} />
            </button>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="mx-auto max-w-[1600px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <section>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Welcome back, {user?.name}!
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary">
            Stay on top of your work, track project progress, and collaborate
            with your team. Everything you need to keep your projects moving
            forward is right here.
          </p>
        </section>

        {/* Statistics */}
        <ProjectStatics stats={stats} />

        {/* Projects Section */}
        <section className="space-y-5">
          {/* Heading + Create Button */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-text-primary">
                All Projects
              </h2>

              <p className="mt-1 text-sm text-text-secondary">
                View and manage all your projects in one place.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCreate}
              className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-lg bg-primary px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-2 sm:self-auto"
            >
              <Plus size={18} />
              <span>New Project</span>
            </button>
          </div>

          <ProjectToolbar
            search={search}
            onSearchChange={handleSearchChange}
            statusFilter={statusFilter}
            onStatusChange={handleStatusChange}
            priorityFilter={priorityFilter}
            onPriorityChange={handlePriorityChange}
            onClearFilters={handleClearFilters}
          />

          {isLoading ? (
            <div className="flex min-h-48 items-center justify-center rounded-xl border border-border bg-surface">
              <div className="flex items-center gap-3 text-sm text-text-secondary">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                Loading projects...
              </div>
            </div>
          ) : (
            <>
              <ProjectTable
                projects={projects}
                currentUserId={user?.id ?? ""}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={setProjectToDelete}
              />



              {/* Pagination */}
              {pagination && pagination.totalProjects > 0 && (
                <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

                  {/* Page size selector */}
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-text-secondary">
                      Rows per page
                    </span>

                    <select
                      value={limit}
                      onChange={(event) =>
                        handleLimitChange(Number(event.target.value))
                      }
                      disabled={isLoading}
                      className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:opacity-50"
                    >
                      {[10, 25, 50, 100].map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Pagination controls */}
                  <div className="flex items-center justify-between gap-4 sm:justify-end">

                    <span className="text-sm text-text-secondary">
                      Page{" "}
                      <span className="font-semibold text-text-primary">
                        {pagination.currentPage}
                      </span>
                      {" "}of{" "}
                      <span className="font-semibold text-text-primary">
                        {pagination.totalPages}
                      </span>
                    </span>

                    <div className="flex items-center gap-2">
                      {/* Previous page */}
                      <button
                        type="button"
                        onClick={handlePreviousPage}
                        disabled={!pagination.hasPrevPage || isLoading}
                        aria-label="Previous page"
                        title="Previous page"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text-secondary transition hover:border-primary hover:bg-primary-light hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:bg-transparent disabled:hover:text-text-secondary"
                      >
                        <ChevronLeft size={18} />
                      </button>

                      {/* Next page */}
                      <button
                        type="button"
                        onClick={handleNextPage}
                        disabled={!pagination.hasNextPage || isLoading}
                        aria-label="Next page"
                        title="Next page"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-text-secondary transition hover:border-primary hover:bg-primary-light hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:bg-transparent disabled:hover:text-text-secondary"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              )}


            </>
          )}
        </section>
      </main>

      {/* Create / Edit Project Modal */}
      <ProjectFormModal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
        users={users}
        project={selectedProject}
      />

      {/* Project Details Modal */}
      <ProjectDetailsModal
        isOpen={Boolean(viewingProject)}
        project={viewingProject}
        onClose={() => setViewingProject(null)}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(projectToDelete)}
        onClose={() => {
          if (!isDeleting) setProjectToDelete(null);
        }}
        onConfirm={handleDelete}
        title="Delete Project?"
        message={`Are you sure you want to delete "${projectToDelete?.name}"? This action cannot be undone.`}
        isLoading={isDeleting}
      />

      {/* Logout Confirmation */}
      <ConfirmDialog
        isOpen={isLogoutDialogOpen}
        onClose={() => {
          if (!isLoggingOut) setIsLogoutDialogOpen(false);
        }}
        onConfirm={handleLogout}
        title="Confirm Logout?"
        message="Are you sure you want to log out of your account?"
        confirmText="Logout"
        isLoading={isLoggingOut}
      />
    </div>
  );
};

export default ProjectDashboard;
