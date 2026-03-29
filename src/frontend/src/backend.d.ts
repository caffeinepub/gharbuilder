import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface MessageThread {
    participants: [Principal, Principal];
    messages: Array<Message>;
    conversationId: bigint;
}
export interface Message {
    id: bigint;
    text: string;
    sender: Principal;
    conversationId: bigint;
    timestamp: bigint;
    receiver: Principal;
}
export interface ConversationSummary {
    lastMessageTime: bigint;
    lastMessage: string;
    unreadMessages: bigint;
    participant: Principal;
    conversationId: bigint;
}
export interface AppNotification {
    id: bigint;
    userId: Principal;
    notificationType: NotificationType;
    createdAt: bigint;
    isRead: boolean;
    message: string;
}
export interface Quote {
    id: bigint;
    estimatedDurationDays: bigint;
    status: QuoteStatus;
    createdAt: bigint;
    sender: Principal;
    projectId: bigint;
    message: string;
    price: bigint;
    responseTime?: bigint;
}
export interface ProjectListing {
    id: bigint;
    status: ProjectStatus;
    client: Principal;
    title: string;
    createdAt: bigint;
    description: string;
    assignedBuilder?: Principal;
    updatedAt: bigint;
    category: ProjectCategory;
    budgetRange: [bigint, bigint];
    location: string;
}
export interface UserProfile {
    bio: string;
    name: string;
    createdAt: bigint;
    role: UserRole;
    isActive: boolean;
    location: string;
}
export interface Project {
    id: bigint;
    status: ProjectStatus;
    client: Principal;
    title: string;
    createdAt: bigint;
    description: string;
    assignedBuilder?: Principal;
    updatedAt: bigint;
    category: ProjectCategory;
    quotes: Array<Quote>;
    budgetRange: [bigint, bigint];
    location: string;
}
export enum NotificationType {
    quoteRejected = "quoteRejected",
    quoteAccepted = "quoteAccepted",
    projectStatusChanged = "projectStatusChanged",
    newMessage = "newMessage",
    newQuoteReceived = "newQuoteReceived"
}
export enum ProjectCategory {
    interior = "interior",
    renovation = "renovation",
    newBuild = "newBuild",
    exterior = "exterior"
}
export enum ProjectStatus {
    cancelled = "cancelled",
    open = "open",
    completed = "completed",
    inProgress = "inProgress"
}
export enum QuoteStatus {
    expired = "expired",
    pending = "pending",
    rejected = "rejected",
    accepted = "accepted"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    adminActivateUser(user: Principal): Promise<void>;
    adminDeactivateUser(user: Principal): Promise<void>;
    adminDeleteProject(projectId: bigint): Promise<void>;
    adminGetAllProjects(): Promise<Array<ProjectListing>>;
    adminGetAllUsers(): Promise<Array<[Principal, UserProfile]>>;
    adminGetPlatformStats(): Promise<{
        totalProjects: bigint;
        totalQuotes: bigint;
        totalUsers: bigint;
    }>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProject(title: string, description: string, location: string, budgetRange: [bigint, bigint], category: ProjectCategory): Promise<bigint>;
    deleteProject(projectId: bigint): Promise<void>;
    editProject(projectId: bigint, title: string, description: string, location: string, budgetRange: [bigint, bigint], category: ProjectCategory): Promise<void>;
    filterProjectsByClient(client: Principal): Promise<Array<ProjectListing>>;
    filterProjectsByStatus(status: ProjectStatus): Promise<Array<ProjectListing>>;
    filterQuotesBySender(sender: Principal): Promise<Array<Quote>>;
    filterQuotesByStatus(projectId: bigint, status: QuoteStatus): Promise<Array<Quote>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getConversationSummaries(): Promise<Array<ConversationSummary>>;
    getMessageThread(conversationId: bigint): Promise<MessageThread | null>;
    getMyNotifications(): Promise<Array<AppNotification>>;
    getProject(projectId: bigint): Promise<[Project, Array<Quote>]>;
    getProjectListings(): Promise<Array<ProjectListing>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markNotificationRead(notificationId: bigint): Promise<void>;
    respondToQuote(projectId: bigint, quoteId: bigint, accept: boolean): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendMessage(receiver: Principal, text: string, conversationId: bigint | null): Promise<bigint>;
    submitQuote(projectId: bigint, price: bigint, durationDays: bigint, message: string): Promise<bigint>;
    updateProjectStatus(projectId: bigint, status: ProjectStatus): Promise<void>;
}
