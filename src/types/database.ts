// Écrit à la main d'après les migrations (tables utilisées en phase 2).
// Une fois le projet Supabase créé, remplacer par : npx supabase gen types typescript --project-id <id>

export type Role = 'student' | 'admin' | 'manager';

export const STUDY_LEVELS = ['L1', 'L2', 'L3', 'M1', 'M2', 'Doctorat'] as const;
export type StudyLevel = (typeof STUDY_LEVELS)[number];

export type ProfileRow = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  student_number: string | null;
  faculty_or_program: string | null;
  study_level: StudyLevel | null;
  campus_id: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProfileUpdate = Partial<
  Pick<
    ProfileRow,
    'first_name' | 'last_name' | 'phone' | 'student_number' | 'faculty_or_program' | 'study_level' | 'campus_id' | 'avatar_url'
  >
>;

export type CampusRow = { id: string; name: string; is_active: boolean };
export type UserRoleRow = { id: string; user_id: string; role: Role; campus_id: string | null; created_at: string };

export type ReportStatus = 'pending' | 'in_progress' | 'resolved' | 'rejected';
export type CategoryRow = { id: string; name: string; is_active: boolean };

export type ReportRow = {
  id: string;
  reference: string;
  user_id: string;
  category_id: string;
  campus_id: string;
  assigned_to: string | null;
  title: string;
  description: string;
  location_details: string;
  image_path: string | null;
  status: ReportStatus;
  created_at: string;
  updated_at: string;
};

export type ReportInsert = Pick<
  ReportRow,
  'id' | 'user_id' | 'category_id' | 'campus_id' | 'title' | 'description' | 'location_details' | 'image_path'
>;

export type ReportUpdateRow = {
  id: string;
  report_id: string;
  actor_id: string | null;
  old_status: ReportStatus | null;
  new_status: ReportStatus;
  comment: string | null;
  created_at: string;
};

export type NotificationRow = {
  id: string;
  user_id: string;
  report_id: string;
  message: string;
  read_at: string | null;
  created_at: string;
};

export type AnnouncementCategory = 'administrative' | 'news' | 'event' | 'academic' | 'practical' | 'opportunity';

export type AnnouncementRow = {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  image_url: string | null;
  author_id: string | null;
  published_at: string | null;
  expires_at: string | null;
  is_published: boolean;
  created_at: string;
};

type AnnouncementInput = Pick<
  AnnouncementRow,
  'title' | 'content' | 'category' | 'image_url' | 'expires_at' | 'is_published'
>;

export type HelpCategory = 'study_partner' | 'project_partner' | 'subject_help' | 'experience';

export type HelpPostRow = {
  id: string;
  author_id: string;
  author_name: string;
  campus_id: string | null;
  category: HelpCategory;
  title: string;
  content: string;
  is_hidden: boolean;
  deleted_at: string | null;
  created_at: string;
};
export type HelpReplyRow = Omit<HelpPostRow, 'category' | 'title'> & { post_id: string };
export type ContentFlagRow = {
  id: string;
  reporter_id: string;
  post_id: string | null;
  reply_id: string | null;
  reason: string;
  status: 'open' | 'closed';
  created_at: string;
};

export type ReferenceRow = { id: string; name: string; is_active: boolean };
export type Count = { label: string; count: number };
export type AdminStats = {
  total: number;
  by_status: Record<ReportStatus, number>;
  by_category: Count[];
  by_campus: Count[];
  by_day: Count[];
};

type Relation<Name extends string, Column extends string, Target extends string, OneToOne extends boolean = false> = {
  foreignKeyName: Name;
  columns: [Column];
  isOneToOne: OneToOne;
  referencedRelation: Target;
  referencedColumns: ['id'];
};

type Table<Row, Update = never, Insert = never, Relationships extends unknown[] = []> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: Relationships;
};

type Rpc<Args, Returns> = { Args: Args; Returns: Returns };

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow, ProfileUpdate>;
      user_roles: Table<UserRoleRow, never, never, [Relation<'user_roles_user_id_fkey', 'user_id', 'profiles', true>]>;
      campuses: Table<CampusRow, Partial<ReferenceRow>, Pick<ReferenceRow, 'name'>>;
      report_categories: Table<CategoryRow, Partial<ReferenceRow>, Pick<ReferenceRow, 'name'>>;
      reports: Table<
        ReportRow,
        never,
        ReportInsert,
        [
          Relation<'reports_category_id_fkey', 'category_id', 'report_categories'>,
          Relation<'reports_campus_id_fkey', 'campus_id', 'campuses'>,
          Relation<'reports_user_id_fkey', 'user_id', 'profiles'>,
          Relation<'reports_assigned_to_fkey', 'assigned_to', 'profiles'>,
        ]
      >;
      report_updates: Table<ReportUpdateRow>;
      notifications: Table<NotificationRow, Pick<NotificationRow, 'read_at'>>;
      announcements: Table<AnnouncementRow, Partial<AnnouncementInput>, AnnouncementInput>;
      help_posts: Table<HelpPostRow, never, Pick<HelpPostRow, 'id' | 'category' | 'title' | 'content'>>;
      help_replies: Table<HelpReplyRow, never, Pick<HelpReplyRow, 'id' | 'post_id' | 'content'>>;
      content_flags: Table<
        ContentFlagRow,
        never,
        { post_id?: string; reply_id?: string; reason: string },
        [
          Relation<'content_flags_post_id_fkey', 'post_id', 'help_posts'>,
          Relation<'content_flags_reply_id_fkey', 'reply_id', 'help_replies'>,
        ]
      >;
    };
    Views: Record<never, never>;
    Functions: {
      change_report_status: Rpc<{ p_report_id: string; p_new_status: ReportStatus; p_comment: string | null }, undefined>;
      add_report_comment: Rpc<{ p_report_id: string; p_comment: string }, undefined>;
      assign_report: Rpc<{ p_report_id: string; p_manager_id: string | null }, undefined>;
      report_people: Rpc<{ p_report_id: string }, { user_id: string; first_name: string; last_name: string }[]>;
      admin_set_role: Rpc<{ p_user_id: string; p_role: Role }, undefined>;
      admin_set_active: Rpc<{ p_user_id: string; p_active: boolean }, undefined>;
      remove_my_content: Rpc<{ p_post_id: string | null; p_reply_id: string | null }, undefined>;
      moderate_content: Rpc<{ p_post_id: string | null; p_reply_id: string | null; p_hidden: boolean }, undefined>;
      admin_stats: Rpc<Record<PropertyKey, never>, AdminStats>;
    };
  };
};
