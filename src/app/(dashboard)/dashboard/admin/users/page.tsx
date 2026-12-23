"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Search, ShieldBan, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import { formatDate, getInitials } from "@/lib/format";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Pagination } from "@/components/ui/Pagination";
import { SkeletonTable } from "@/components/ui/SkeletonCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import type { PaginationMeta, Role, User } from "@/types";

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [blockedFilter, setBlockedFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [blockTarget, setBlockTarget] = useState<User | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const fetchUsers = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<User[]>("/users", {
        signal: controller.signal,
        params: {
          search: debouncedSearch.trim() || undefined,
          role: roleFilter === "ALL" ? undefined : roleFilter,
          isBlocked: blockedFilter === "ALL" ? undefined : blockedFilter,
          page,
          limit: 10,
        },
      });
      if (!controller.signal.aborted) {
        setUsers(res.data || []);
        setMeta(res.meta || null);
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(
        err instanceof ApiError ? err.message : "Failed to load users."
      );
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [debouncedSearch, roleFilter, blockedFilter, page]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchUsers());
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchUsers]);

  const handleRoleChange = async (targetUser: User, newRole: Role) => {
    if (targetUser.role === newRole) return;
    setUpdatingUserId(targetUser.id);
    try {
      await api.patch(`/users/${targetUser.id}/role`, { role: newRole });
      toast.success(`Updated ${targetUser.name}'s role to ${newRole}.`);
      void fetchUsers();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to change role."
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleConfirmBlockToggle = async () => {
    if (!blockTarget) return;
    setUpdatingUserId(blockTarget.id);
    const nextBlocked = !blockTarget.isBlocked;
    try {
      await api.patch(`/users/${blockTarget.id}/block`, {
        isBlocked: nextBlocked,
      });
      toast.success(
        nextBlocked
          ? `${blockTarget.name} has been blocked.`
          : `${blockTarget.name} has been unblocked.`
      );
      setBlockTarget(null);
      void fetchUsers();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to update user status."
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <RoleGuard allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Users</h1>
          <p className="text-sm text-muted-foreground">
            Search platform accounts, update user roles, and block or unblock
            access with instant server-side JWT enforcement.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search users by name or email"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>
          <Select
            value={roleFilter}
            onValueChange={(val) => {
              setRoleFilter(val);
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="Filter users by role" className="w-full sm:w-44">
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Roles</SelectItem>
              <SelectItem value="ATTENDEE">Attendee</SelectItem>
              <SelectItem value="ORGANIZER">Organizer</SelectItem>
              <SelectItem value="ADMIN">Admin</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={blockedFilter}
            onValueChange={(val) => {
              setBlockedFilter(val);
              setPage(1);
            }}
          >
            <SelectTrigger aria-label="Filter users by account status" className="w-full sm:w-44">
              <SelectValue placeholder="Account Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Accounts</SelectItem>
              <SelectItem value="false">Active Only</SelectItem>
              <SelectItem value="true">Blocked Only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <SkeletonTable rows={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchUsers} />
        ) : users.length === 0 ? (
          <EmptyState
            title="No users match your search"
            description="Try clearing the search query or role filter."
          />
        ) : (
          <Card className="border-border/80 shadow-xs">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Access</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => {
                      const isSelf = currentUser?.id === u.id;
                      const busy = updatingUserId === u.id;
                      return (
                        <TableRow key={u.id}>
                          <TableCell className="min-w-[230px]">
                            <div className="flex items-center gap-3">
                              <Avatar className="size-8 border border-border">
                                <AvatarImage
                                  src={u.avatarUrl || undefined}
                                  alt={u.name}
                                />
                                <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                                  {getInitials(u.name)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold truncate">
                                  {u.name}{" "}
                                  {isSelf && (
                                    <span className="text-[11px] font-normal text-primary">
                                      (You)
                                    </span>
                                  )}
                                </p>
                                <p className="text-xs text-muted-foreground truncate">
                                  {u.email}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Select
                              value={u.role}
                              disabled={isSelf || busy}
                              onValueChange={(val) =>
                                handleRoleChange(u, val as Role)
                              }
                            >
                              <SelectTrigger
                                aria-label={`Change role for ${u.name}`}
                                className="h-8 w-36 text-xs"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="ATTENDEE">
                                  Attendee
                                </SelectItem>
                                <SelectItem value="ORGANIZER">
                                  Organizer
                                </SelectItem>
                                <SelectItem value="ADMIN">Admin</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                u.isBlocked
                                  ? "border-rose-300 bg-rose-50 text-rose-800"
                                  : "border-emerald-300 bg-emerald-50 text-emerald-800"
                              }
                            >
                              {u.isBlocked ? "Blocked" : "Active"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatDate(u.createdAt)}
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap">
                            <Button
                              size="sm"
                              variant={u.isBlocked ? "outline" : "ghost"}
                              disabled={isSelf || busy}
                              className={
                                u.isBlocked
                                  ? "text-emerald-700 hover:text-emerald-800"
                                  : "text-destructive hover:text-destructive hover:bg-destructive/10"
                              }
                              onClick={() => setBlockTarget(u)}
                            >
                              {u.isBlocked ? (
                                <>
                                  <ShieldCheck className="mr-1.5 size-3.5" />
                                  Unblock
                                </>
                              ) : (
                                <>
                                  <ShieldBan className="mr-1.5 size-3.5" />
                                  Block
                                </>
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              <div className="px-4 pb-4">
                <Pagination meta={meta} onPageChange={setPage} />
              </div>
            </CardContent>
          </Card>
        )}

        <ConfirmModal
          open={Boolean(blockTarget)}
          onOpenChange={(open) => !open && setBlockTarget(null)}
          title={
            blockTarget?.isBlocked
              ? `Unblock ${blockTarget.name}?`
              : `Block ${blockTarget?.name}?`
          }
          description={
            blockTarget?.isBlocked
              ? "This restores the user's ability to sign in and access their dashboard."
              : "Blocked users are immediately locked out of all private API endpoints on their next request."
          }
          confirmLabel={
            blockTarget?.isBlocked ? "Unblock User" : "Block User"
          }
          variant={blockTarget?.isBlocked ? "default" : "destructive"}
          isLoading={Boolean(updatingUserId)}
          onConfirm={handleConfirmBlockToggle}
        />
      </div>
    </RoleGuard>
  );
}
