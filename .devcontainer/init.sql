-- =============================================
-- Hasura Task Management System Database Schema (Keycloak Integration)
-- =============================================

-- 1. プロジェクトテーブル
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    owner_keycloak_id VARCHAR(255) NOT NULL, -- Keycloak user ID
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'archived', 'completed')),
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. プロジェクトメンバー（多対多の中間テーブル）
CREATE TABLE project_members (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    keycloak_user_id VARCHAR(255) NOT NULL, -- Keycloak user ID
    role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('owner', 'manager', 'member')),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(project_id, keycloak_user_id)
);

-- 3. タスクテーブル
CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'review', 'done')),
    priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    assignee_keycloak_id VARCHAR(255), -- Keycloak user ID
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    reporter_keycloak_id VARCHAR(255) NOT NULL, -- Keycloak user ID
    due_date TIMESTAMP WITH TIME ZONE,
    estimated_hours INTEGER,
    actual_hours INTEGER,
    tags TEXT[], -- PostgreSQL配列型
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. タスクコメントテーブル
CREATE TABLE task_comments (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    keycloak_user_id VARCHAR(255) NOT NULL, -- Keycloak user ID
    parent_comment_id INTEGER REFERENCES task_comments(id) ON DELETE CASCADE, -- ネストコメント用
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. タスク履歴テーブル（ステータス変更等の履歴）
CREATE TABLE task_history (
    id SERIAL PRIMARY KEY,
    task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    keycloak_user_id VARCHAR(255) NOT NULL, -- Keycloak user ID
    field_name VARCHAR(50) NOT NULL, -- 変更されたフィールド名
    old_value TEXT,
    new_value TEXT,
    action VARCHAR(50) NOT NULL, -- 'created', 'updated', 'assigned', 'status_changed'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. ファイル添付テーブル
CREATE TABLE attachments (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    task_id INTEGER REFERENCES tasks(id) ON DELETE CASCADE,
    comment_id INTEGER REFERENCES task_comments(id) ON DELETE CASCADE,
    uploaded_by_keycloak_id VARCHAR(255) NOT NULL, -- Keycloak user ID
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT attachment_belongs_to_task_or_comment CHECK (
        (task_id IS NOT NULL AND comment_id IS NULL) OR
        (task_id IS NULL AND comment_id IS NOT NULL)
    )
);

-- 7. 招待テーブル（プロジェクト招待管理）
CREATE TABLE project_invitations (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    invited_by_keycloak_id VARCHAR(255) NOT NULL, -- Keycloak user ID
    role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('manager', 'member')),
    token VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'expired')),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    accepted_at TIMESTAMP WITH TIME ZONE
);

-- 8. 通知テーブル
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    keycloak_user_id VARCHAR(255) NOT NULL, -- Keycloak user ID
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'task_assigned', 'task_updated', 'comment_added', 'project_invitation'
    related_entity_type VARCHAR(50), -- 'task', 'project', 'comment'
    related_entity_id INTEGER,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- インデックス作成
-- =============================================

-- プロジェクト関連
CREATE INDEX idx_projects_owner_keycloak_id ON projects(owner_keycloak_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_project_members_project_id ON project_members(project_id);
CREATE INDEX idx_project_members_keycloak_user_id ON project_members(keycloak_user_id);

-- タスク関連
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_assignee_keycloak_id ON tasks(assignee_keycloak_id);
CREATE INDEX idx_tasks_reporter_keycloak_id ON tasks(reporter_keycloak_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_priority ON tasks(priority);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);

-- コメント関連
CREATE INDEX idx_task_comments_task_id ON task_comments(task_id);
CREATE INDEX idx_task_comments_keycloak_user_id ON task_comments(keycloak_user_id);

-- 履歴関連
CREATE INDEX idx_task_history_task_id ON task_history(task_id);
CREATE INDEX idx_task_history_keycloak_user_id ON task_history(keycloak_user_id);
CREATE INDEX idx_task_history_created_at ON task_history(created_at);

-- 添付ファイル関連
CREATE INDEX idx_attachments_task_id ON attachments(task_id);
CREATE INDEX idx_attachments_comment_id ON attachments(comment_id);
CREATE INDEX idx_attachments_uploaded_by_keycloak_id ON attachments(uploaded_by_keycloak_id);

-- 招待関連
CREATE INDEX idx_project_invitations_token ON project_invitations(token);
CREATE INDEX idx_project_invitations_email ON project_invitations(email);
CREATE INDEX idx_project_invitations_invited_by_keycloak_id ON project_invitations(invited_by_keycloak_id);
CREATE INDEX idx_project_invitations_expires_at ON project_invitations(expires_at);

-- 通知関連
CREATE INDEX idx_notifications_keycloak_user_id ON notifications(keycloak_user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- =============================================
-- トリガー関数（updated_at自動更新）
-- =============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- updated_atトリガー設定
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_task_comments_updated_at BEFORE UPDATE ON task_comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- タスク履歴自動記録トリガー
-- =============================================

CREATE OR REPLACE FUNCTION log_task_changes()
RETURNS TRIGGER AS $$
BEGIN
    -- 新規作成の場合
    IF TG_OP = 'INSERT' THEN
        INSERT INTO task_history (task_id, keycloak_user_id, field_name, new_value, action)
        VALUES (NEW.id, NEW.reporter_keycloak_id, 'created', 'Task created', 'created');
        RETURN NEW;
    END IF;

    -- 更新の場合
    IF TG_OP = 'UPDATE' THEN
        -- ステータス変更
        IF OLD.status != NEW.status THEN
            INSERT INTO task_history (task_id, keycloak_user_id, field_name, old_value, new_value, action)
            VALUES (NEW.id, COALESCE(NEW.assignee_keycloak_id, NEW.reporter_keycloak_id), 'status', OLD.status, NEW.status, 'status_changed');
        END IF;

        -- 担当者変更
        IF OLD.assignee_keycloak_id IS DISTINCT FROM NEW.assignee_keycloak_id THEN
            INSERT INTO task_history (task_id, keycloak_user_id, field_name, old_value, new_value, action)
            VALUES (NEW.id, COALESCE(NEW.assignee_keycloak_id, NEW.reporter_keycloak_id), 'assignee_keycloak_id',
                   COALESCE(OLD.assignee_keycloak_id, 'unassigned'),
                   COALESCE(NEW.assignee_keycloak_id, 'unassigned'), 'assigned');
        END IF;

        -- 優先度変更
        IF OLD.priority != NEW.priority THEN
            INSERT INTO task_history (task_id, keycloak_user_id, field_name, old_value, new_value, action)
            VALUES (NEW.id, COALESCE(NEW.assignee_keycloak_id, NEW.reporter_keycloak_id), 'priority', OLD.priority, NEW.priority, 'updated');
        END IF;

        RETURN NEW;
    END IF;

    RETURN NULL;
END;
$$ language 'plpgsql';

CREATE TRIGGER task_changes_trigger
    AFTER INSERT OR UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION log_task_changes();

-- =============================================
-- サンプルデータ挿入（Keycloak user IDs使用）
-- =============================================

-- サンプルプロジェクト（実際のKeycloak UIDに置き換える必要があります）
INSERT INTO projects (name, description, owner_keycloak_id) VALUES
('Webアプリケーション開発', '新しいWebアプリケーションの開発プロジェクト', 'keycloak-manager-uid-1'),
('モバイルアプリ開発', 'iOS/Androidアプリの開発', 'keycloak-manager-uid-1');

-- プロジェクトメンバー追加
INSERT INTO project_members (project_id, keycloak_user_id, role) VALUES
(1, 'keycloak-manager-uid-1', 'owner'),
(1, 'keycloak-dev-uid-1', 'member'),
(1, 'keycloak-dev-uid-2', 'member'),
(2, 'keycloak-manager-uid-1', 'owner'),
(2, 'keycloak-dev-uid-1', 'member');

-- サンプルタスク
INSERT INTO tasks (title, description, status, priority, assignee_keycloak_id, project_id, reporter_keycloak_id) VALUES
('データベース設計', 'ユーザー管理テーブルの設計', 'done', 'high', 'keycloak-dev-uid-1', 1, 'keycloak-manager-uid-1'),
('ログイン機能実装', 'Keycloak認証連携機能', 'in_progress', 'high', 'keycloak-dev-uid-1', 1, 'keycloak-manager-uid-1'),
('UI/UXデザイン', 'メイン画面のデザイン作成', 'todo', 'medium', 'keycloak-dev-uid-2', 1, 'keycloak-manager-uid-1'),
('API開発', 'GraphQL API エンドポイントの実装', 'in_progress', 'high', 'keycloak-dev-uid-1', 1, 'keycloak-manager-uid-1');

-- サンプルコメント
INSERT INTO task_comments (content, task_id, keycloak_user_id) VALUES
('データベース設計が完了しました。レビューお願いします。', 1, 'keycloak-dev-uid-1'),
('Keycloak連携の実装を開始しました。', 2, 'keycloak-dev-uid-1'),
('デザインの詳細要件を確認したいです。', 3, 'keycloak-dev-uid-2');

-- =============================================
-- ビュー作成（よく使うクエリ用）
-- =============================================

-- タスクの詳細情報ビュー（Keycloak統合）
CREATE VIEW task_details AS
SELECT
    t.id,
    t.title,
    t.description,
    t.status,
    t.priority,
    t.due_date,
    t.estimated_hours,
    t.actual_hours,
    t.tags,
    t.created_at,
    t.updated_at,
    p.name as project_name,
    p.id as project_id,
    t.assignee_keycloak_id,
    t.reporter_keycloak_id
FROM tasks t
LEFT JOIN projects p ON t.project_id = p.id;

-- プロジェクトの統計情報ビュー
CREATE VIEW project_stats AS
SELECT
    p.id,
    p.name,
    p.status,
    COUNT(t.id) as total_tasks,
    COUNT(CASE WHEN t.status = 'done' THEN 1 END) as completed_tasks,
    COUNT(CASE WHEN t.status = 'in_progress' THEN 1 END) as in_progress_tasks,
    COUNT(CASE WHEN t.status = 'todo' THEN 1 END) as todo_tasks,
    COUNT(pm.keycloak_user_id) as member_count
FROM projects p
LEFT JOIN tasks t ON p.id = t.project_id
LEFT JOIN project_members pm ON p.id = pm.project_id
GROUP BY p.id, p.name, p.status;