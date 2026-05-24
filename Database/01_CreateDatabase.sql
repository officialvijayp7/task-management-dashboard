-- =============================================
-- Task Management Dashboard - Database Script
-- Run this in SSMS
-- =============================================

USE master;
GO

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'TaskManagementDB')
BEGIN
    CREATE DATABASE TaskManagementDB;
END
GO

USE TaskManagementDB;
GO

-- =============================================
-- Table: Tasks
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Tasks' AND xtype='U')
BEGIN
    CREATE TABLE Tasks (
        Id              INT IDENTITY(1,1) PRIMARY KEY,
        Title           NVARCHAR(300) NOT NULL,
        Description     NVARCHAR(MAX) NULL,
        Priority        NVARCHAR(20) NOT NULL DEFAULT 'Medium', -- Low, Medium, High
        DueDate         DATE NOT NULL,
        Status          NVARCHAR(20) NOT NULL DEFAULT 'Todo',   -- Todo, InProgress, Completed
        AssignedTo      NVARCHAR(50) NOT NULL,                  -- username
        Role            NVARCHAR(20) NOT NULL DEFAULT 'user',   -- admin, user
        CreatedAt       DATETIME DEFAULT GETDATE(),
        UpdatedAt       DATETIME NULL
    );
END
GO

-- =============================================
-- Seed Sample Tasks
-- =============================================
IF NOT EXISTS (SELECT TOP 1 1 FROM Tasks)
BEGIN
    -- Admin tasks
    INSERT INTO Tasks (Title, Description, Priority, DueDate, Status, AssignedTo, Role)
    VALUES
    ('Setup project infrastructure', 'Configure CI/CD pipeline and cloud environment', 'High', '2026-05-30', 'InProgress', 'admin', 'admin'),
    ('Review team performance', 'Quarterly review for all team members', 'Medium', '2026-06-10', 'Todo', 'admin', 'admin'),
    ('Security audit', 'Run full security audit on production servers', 'High', '2026-05-28', 'Completed', 'admin', 'admin');

    -- User tasks
    INSERT INTO Tasks (Title, Description, Priority, DueDate, Status, AssignedTo, Role)
    VALUES
    ('Complete Angular assignment', 'Build the task management dashboard', 'High', '2026-05-25', 'InProgress', 'john', 'user'),
    ('Write unit tests', 'Write tests for all components', 'Medium', '2026-06-01', 'Todo', 'john', 'user'),
    ('Update documentation', 'Update the README and API docs', 'Low', '2026-06-05', 'Todo', 'john', 'user');
END
GO

PRINT 'TaskManagementDB created successfully!';
GO
