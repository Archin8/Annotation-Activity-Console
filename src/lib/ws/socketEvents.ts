import { z } from "zod";

// Assignee schema matches the API structure
export const WsAssigneeSchema = z.object({
  id: z.string(),
  name: z.string(),
}).nullable();

// Schema for task.updated event payload
export const TaskUpdatedPayloadSchema = z.object({
  id: z.string(),
  status: z.string(),
  updatedAt: z.union([z.number(), z.string()]),
});

// Schema for task.assigned event payload
export const TaskAssignedPayloadSchema = z.object({
  id: z.string(),
  assignee: WsAssigneeSchema,
});

// Schema for annotation.created event payload
export const AnnotationCreatedPayloadSchema = z.object({
  taskId: z.string(),
  by: z.string(),
  at: z.number(),
});

// Discriminated union for WebSocket events
export const WsEventSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("task.updated"),
    payload: TaskUpdatedPayloadSchema,
  }),
  z.object({
    kind: z.literal("task.assigned"),
    payload: TaskAssignedPayloadSchema,
  }),
  z.object({
    kind: z.literal("annotation.created"),
    payload: AnnotationCreatedPayloadSchema,
  }),
]);

export type WsEvent = z.infer<typeof WsEventSchema>;
export type TaskUpdatedPayload = z.infer<typeof TaskUpdatedPayloadSchema>;
export type TaskAssignedPayload = z.infer<typeof TaskAssignedPayloadSchema>;
export type AnnotationCreatedPayload = z.infer<typeof AnnotationCreatedPayloadSchema>;
