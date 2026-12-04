"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, unwrap, type Schemas } from "@/lib/api";

export type Task = Schemas["TaskOut"];
export type TaskIn = Schemas["TaskIn"];
export type TaskPatch = Schemas["TaskUpdate"];
export type TaskStatus = Task["status"];
export type Priority = Task["priority"];
export type Project = Schemas["ProjectOut"];
export type ProjectIn = Schemas["ProjectIn"];
export type ProjectPatch = Schemas["ProjectUpdate"];
export type ProjectStatus = Project["status"];
export type WorkArea = Schemas["WorkAreaOut"];
export type Comment = Schemas["CommentOut"];
export type TaskEvent = Schemas["TaskEventOut"];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "À faire",
  in_progress: "En cours",
  blocked: "Bloquée",
  submitted: "Soumise",
  changes_requested: "À corriger",
  validated: "Validée",
  cancelled: "Annulée",
};

export const PRIORITY_LABELS: Record<Priority, string> = { low: "Basse", normal: "Normale", high: "Haute" };
export const PRIORITIES: Priority[] = ["low", "normal", "high"];

const keys = {
  tasks: (org: string) => ["org", org, "tasks"] as const,
  task: (org: string, id: string) => ["org", org, "tasks", id] as const,
  comments: (org: string, id: string) => ["org", org, "tasks", id, "comments"] as const,
  events: (org: string, id: string) => ["org", org, "tasks", id, "events"] as const,
  projects: (org: string) => ["org", org, "projects"] as const,
  areas: (org: string) => ["org", org, "work-areas"] as const,
};
const orgPath = (org: string) => ({ params: { path: { org_id: org } } });
const taskPath = (org: string, id: string) => ({ params: { path: { org_id: org, task_id: id } } });

export function useTasks(org: string) {
  return useQuery({ queryKey: keys.tasks(org), queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/tasks", orgPath(org))) });
}

export function useTask(org: string, id: string) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: keys.task(org, id),
    queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/tasks/{task_id}", taskPath(org, id))),
    // Ouverture depuis la liste : la tâche s'affiche tout de suite, puis se rafraîchit.
    initialData: () => queryClient.getQueryData<Task[]>(keys.tasks(org))?.find((t) => t.id === id),
  });
}

export function useProjects(org: string) {
  return useQuery({ queryKey: keys.projects(org), queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/projects", orgPath(org))) });
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = { active: "Actif", on_hold: "En pause", done: "Terminé" };

/** Un projet créé ou modifié remplace l'ancien dans la liste en cache. */
function useStoreProject(org: string) {
  const queryClient = useQueryClient();
  return (project: Project) =>
    queryClient.setQueryData<Project[]>(keys.projects(org), (list) => {
      if (!list) return [project];
      return list.some((p) => p.id === project.id) ? list.map((p) => (p.id === project.id ? project : p)) : [...list, project];
    });
}

export function useCreateProject(org: string) {
  const store = useStoreProject(org);
  return useMutation({
    mutationFn: (body: ProjectIn) => unwrap(api.POST("/api/v1/orgs/{org_id}/projects", { ...orgPath(org), body })),
    onSuccess: store,
  });
}

export function useUpdateProject(org: string) {
  const store = useStoreProject(org);
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: ProjectPatch }) =>
      unwrap(api.PATCH("/api/v1/orgs/{org_id}/projects/{project_id}", { params: { path: { org_id: org, project_id: id } }, body: patch })),
    onSuccess: store,
  });
}

export function useWorkAreas(org: string) {
  return useQuery({ queryKey: keys.areas(org), queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/work-areas", orgPath(org))) });
}

export function useComments(org: string, id: string) {
  return useQuery({
    queryKey: keys.comments(org, id),
    queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/tasks/{task_id}/comments", taskPath(org, id))),
  });
}

export function useEvents(org: string, id: string) {
  return useQuery({
    queryKey: keys.events(org, id),
    queryFn: () => unwrap(api.GET("/api/v1/orgs/{org_id}/tasks/{task_id}/events", taskPath(org, id))),
  });
}

/** Une tâche modifiée remplace l'ancienne partout (liste, détail) et l'historique se recharge. */
function useStoreTask(org: string) {
  const queryClient = useQueryClient();
  return (task: Task) => {
    queryClient.setQueryData<Task[]>(keys.tasks(org), (list) => {
      if (!list) return list;
      return list.some((t) => t.id === task.id) ? list.map((t) => (t.id === task.id ? task : t)) : [...list, task];
    });
    queryClient.setQueryData(keys.task(org, task.id), task);
    queryClient.invalidateQueries({ queryKey: keys.events(org, task.id) });
    queryClient.invalidateQueries({ queryKey: [...keys.task(org, task.id), "proofs"] });
    queryClient.invalidateQueries({ queryKey: ["org", org, "reviews"] });
  };
}

/** Décision du reviewer (écran 14) : valider, demander une correction ou poser une question. */
export function useReview(org: string) {
  const store = useStoreTask(org);
  return useMutation({
    mutationFn: ({ task, outcome, reason }: { task: string; outcome: Schemas["ReviewOutcome"]; reason?: string }) =>
      unwrap(api.POST("/api/v1/orgs/{org_id}/tasks/{task_id}/reviews", { ...taskPath(org, task), body: { outcome, reason } })),
    onSuccess: store,
  });
}

export function useCreateTask(org: string) {
  const store = useStoreTask(org);
  return useMutation({
    mutationFn: (body: TaskIn) => unwrap(api.POST("/api/v1/orgs/{org_id}/tasks", { ...orgPath(org), body })),
    onSuccess: store,
  });
}

export function useUpdateTask(org: string) {
  const store = useStoreTask(org);
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: TaskPatch }) =>
      unwrap(api.PATCH("/api/v1/orgs/{org_id}/tasks/{task_id}", { ...taskPath(org, id), body: patch })),
    onSuccess: store,
  });
}

/**
 * Changement de statut optimiste (glisser-déposer du Kanban) : la carte bouge tout de suite,
 * et revient à sa place si l'API refuse. `blocked` passe par le signalement d'un blocage.
 */
export function useMoveTask(org: string) {
  const queryClient = useQueryClient();
  const store = useStoreTask(org);
  return useMutation({
    mutationFn: ({ task, status, reason }: { task: Task; status: TaskStatus; reason?: string }) => {
      if (status === "blocked") {
        return unwrap(
          api.POST("/api/v1/orgs/{org_id}/tasks/{task_id}/blocker", { ...taskPath(org, task.id), body: { reason: reason ?? "" } }),
        );
      }
      if (task.status === "blocked" && status === "in_progress") {
        return unwrap(api.POST("/api/v1/orgs/{org_id}/tasks/{task_id}/blocker/lift", taskPath(org, task.id)));
      }
      // Soumission et revue passent par les preuves (contrôle de complétude, revue tracée).
      if (status === "submitted") {
        return unwrap(api.POST("/api/v1/orgs/{org_id}/tasks/{task_id}/submit", { ...taskPath(org, task.id), body: { message: "" } }));
      }
      if (status === "validated" || status === "changes_requested") {
        return unwrap(
          api.POST("/api/v1/orgs/{org_id}/tasks/{task_id}/reviews", {
            ...taskPath(org, task.id),
            body: { outcome: status, reason },
          }),
        );
      }
      return unwrap(
        api.POST("/api/v1/orgs/{org_id}/tasks/{task_id}/status", { ...taskPath(org, task.id), body: { status, reason } }),
      );
    },
    onMutate: async ({ task, status }) => {
      await queryClient.cancelQueries({ queryKey: keys.tasks(org) });
      const previous = queryClient.getQueryData<Task[]>(keys.tasks(org));
      queryClient.setQueryData<Task[]>(keys.tasks(org), (list) => list?.map((t) => (t.id === task.id ? { ...t, status } : t)));
      return { previous };
    },
    onError: (_e, _v, context) => queryClient.setQueryData(keys.tasks(org), context?.previous),
    onSuccess: store,
  });
}

export function useAddComment(org: string, id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: string) =>
      unwrap(api.POST("/api/v1/orgs/{org_id}/tasks/{task_id}/comments", { ...taskPath(org, id), body: { body } })),
    onSuccess: (comment) => {
      queryClient.setQueryData<Comment[]>(keys.comments(org, id), (list) => [...(list ?? []), comment]);
      const bump = (t: Task) => (t.id === id ? { ...t, comments_count: t.comments_count + 1 } : t);
      queryClient.setQueryData<Task[]>(keys.tasks(org), (list) => list?.map(bump));
      queryClient.setQueryData<Task>(keys.task(org, id), (t) => (t ? bump(t) : t));
    },
  });
}

export function useCreateWorkArea(org: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => unwrap(api.POST("/api/v1/orgs/{org_id}/work-areas", { ...orgPath(org), body: { name } })),
    onSuccess: (area) => queryClient.setQueryData<WorkArea[]>(keys.areas(org), (list) => [...(list ?? []), area]),
  });
}

// --- Règles d'affichage ----------------------------------------------------------

export type DueGroup = "overdue" | "today" | "week" | "later";
export const DUE_GROUPS: { key: DueGroup; label: string }[] = [
  { key: "overdue", label: "En retard" },
  { key: "today", label: "Aujourd'hui" },
  { key: "week", label: "Cette semaine" },
  { key: "later", label: "Plus tard" },
];

/** Date locale AAAA-MM-JJ (les échéances sont des dates sans heure). */
export function isoDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function dueGroup(task: Task, today = new Date()): DueGroup {
  if (task.is_overdue) return "overdue";
  const day = isoDay(today);
  if (task.due_date <= day) return "today";
  const sunday = new Date(today);
  sunday.setDate(today.getDate() + ((7 - today.getDay()) % 7));
  return task.due_date <= isoDay(sunday) ? "week" : "later";
}

const DATE_FMT = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });
const TIME_FMT = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });

export function formatDay(iso: string): string {
  return DATE_FMT.format(new Date(`${iso}T00:00:00`));
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return `${DATE_FMT.format(d)} à ${TIME_FMT.format(d)}`;
}

/** « dans 3 jours », « demain », « il y a 2 jours ». */
export function relativeDay(iso: string, today = new Date()): string {
  const days = Math.round((new Date(`${iso}T00:00:00`).getTime() - new Date(`${isoDay(today)}T00:00:00`).getTime()) / 86_400_000);
  return new Intl.RelativeTimeFormat("fr-FR", { numeric: "auto" }).format(days, "day");
}

export function relativeTime(iso: string, now = Date.now()): string {
  const minutes = Math.round((new Date(iso).getTime() - now) / 60_000);
  const rtf = new Intl.RelativeTimeFormat("fr-FR", { numeric: "auto" });
  if (minutes === 0) return "à l'instant"; // Intl dirait « cette minute-ci »
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");
  if (Math.abs(minutes) < 60 * 24) return rtf.format(Math.round(minutes / 60), "hour");
  return rtf.format(Math.round(minutes / 1440), "day");
}

/** Statuts atteignables depuis chaque statut (miroir de l'API, qui vérifie aussi qui a le droit). */
export const NEXT_STATUSES: Record<TaskStatus, TaskStatus[]> = {
  todo: ["in_progress", "blocked", "cancelled"],
  in_progress: ["todo", "submitted", "blocked", "cancelled"],
  blocked: ["in_progress", "cancelled"],
  submitted: ["validated", "changes_requested", "cancelled"],
  changes_requested: ["in_progress", "blocked", "cancelled"],
  validated: [],
  cancelled: [],
};

/** Ces passages demandent un motif écrit. */
export const NEEDS_REASON: Partial<Record<TaskStatus, { title: string; label: string; cta: string }>> = {
  blocked: { title: "Signaler un blocage", label: "Qu'est-ce qui vous bloque ?", cta: "Signaler le blocage" },
  changes_requested: { title: "Demander une correction", label: "Que faut-il corriger ?", cta: "Demander la correction" },
  cancelled: { title: "Annuler la tâche", label: "Motif de l'annulation", cta: "Annuler la tâche" },
};

/** Libellé d'action pour aller vers un statut (menus « Changer le statut »). */
export const MOVE_LABELS: Record<TaskStatus, string> = {
  todo: "Remettre à faire",
  in_progress: "Passer en cours",
  blocked: "Signaler un blocage",
  submitted: "Soumettre pour validation",
  changes_requested: "Demander une correction",
  validated: "Valider",
  cancelled: "Annuler la tâche",
};
