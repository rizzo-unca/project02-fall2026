import React, { useState, useEffect } from 'react';
import TodoFilters from './TodoFilters';
import {
    Alert,
    App as AntApp,
    Button,
    Card,
    Checkbox,
    Empty,
    Flex,
    Popconfirm,
    Spin,
    Tag,
    Typography,
} from 'antd';
import { DeleteOutlined } from '@ant-design/icons';

function TodoCard({
    title,
    todos,
    onDelete,
    onToggle,
    categoryNames,
    emptyText,
}) {
    return (
        <Card
            title={title}
            extra={<Tag>{todos.length}</Tag>}
            style={{ marginBottom: 16 }}
        >
            {todos.length === 0 ? (
                <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={emptyText}
                />
            ) : (
                <Flex vertical gap={8}>
                    {todos.map((todo) => (
                        <Card size="small" type="inner" key={todo.id}>
                            <Flex
                                justify="space-between"
                                align="center"
                                gap={12}
                            >
                                <Flex align="flex-start" gap={12}>
                                    <Checkbox
                                        checked={todo.completed}
                                        onChange={(e) =>
                                            onToggle(todo, e.target.checked)
                                        }
                                    />
                                    <Flex vertical gap={4}>
                                        <Flex align="center" gap={8}>
                                            <Typography.Text
                                                strong
                                                delete={todo.completed}
                                                type={
                                                    todo.completed
                                                        ? 'secondary'
                                                        : undefined
                                                }
                                            >
                                                {todo.title}
                                            </Typography.Text>
                                            {categoryNames && (
                                                <Tag>
                                                    {categoryNames[
                                                        todo.category_id
                                                    ] ?? 'Uncategorized'}
                                                </Tag>
                                            )}
                                        </Flex>
                                        {todo.description && (
                                            <Typography.Text type="secondary">
                                                {todo.description}
                                            </Typography.Text>
                                        )}
                                    </Flex>
                                </Flex>
                                <Popconfirm
                                    title="Delete this todo?"
                                    okText="Delete"
                                    okButtonProps={{ danger: true }}
                                    onConfirm={() => onDelete(todo)}
                                >
                                    <Button
                                        danger
                                        size="small"
                                        icon={<DeleteOutlined />}
                                    >
                                        Delete
                                    </Button>
                                </Popconfirm>
                            </Flex>
                        </Card>
                    ))}
                </Flex>
            )}
        </Card>
    );
}

const DEFAULT_FILTERS = {
    search: '',
    status: 'all',
    category: 'all',
    dateRange: null,
};

function buildQuery(filters) {
    const params = new URLSearchParams();
    if (filters.search.trim()) params.set('search', filters.search.trim());
    if (filters.status === 'active') params.set('completed', 'false');
    if (filters.status === 'completed') params.set('completed', 'true');
    if (filters.category === 'none') {
        params.set('uncategorized', 'true');
    } else if (filters.category !== 'all') {
        params.set('category_id', filters.category);
    }
    if (filters.dateRange) {
        params.set('created_after', filters.dateRange[0].format('YYYY-MM-DD'));
        params.set('created_before', filters.dateRange[1].format('YYYY-MM-DD'));
    }
    return params.toString();
}

export default function Todos({ API_URL, refreshTrigger, categories }) {
    const { message } = AntApp.useApp();
    const [todoList, setTodoList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [filters, setFilters] = useState(DEFAULT_FILTERS);

    const hasFilters =
        filters.search.trim() !== '' ||
        filters.status !== 'all' ||
        filters.category !== 'all' ||
        filters.dateRange !== null;

    async function fetchTodos(isStale = () => false) {
        try {
            const response = await fetch(
                `${API_URL}/todos?${buildQuery(filters)}`
            );
            if (!response.ok) throw new Error();
            const data = await response.json();
            if (isStale()) return;
            setTodoList(data);
            setLoadError(false);
        } catch {
            if (!isStale()) setLoadError(true);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        let ignore = false;
        const timer = setTimeout(() => fetchTodos(() => ignore), 300);
        return () => {
            ignore = true;
            clearTimeout(timer);
        };
    }, [refreshTrigger, filters]);

    const categoryNames = Object.fromEntries(
        categories.map((category) => [category.id, category.name])
    );

    async function toggleTodo(todo, completed) {
        try {
            const response = await fetch(`${API_URL}/todos/${todo.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed }),
            });
            if (!response.ok) throw new Error();
            message.success(
                completed
                    ? `Completed "${todo.title}"`
                    : `Moved "${todo.title}" back to ${
                          categoryNames[todo.category_id] ?? 'Uncategorized'
                      }`
            );
            fetchTodos();
        } catch {
            message.error('Could not update the todo.');
        }
    }

    async function deleteTodo(todo) {
        try {
            const response = await fetch(`${API_URL}/todos/${todo.id}`, {
                method: 'DELETE',
            });
            if (!response.ok) throw new Error();
            message.success(`Deleted "${todo.title}"`);
            fetchTodos();
        } catch {
            message.error('Could not delete the todo.');
        }
    }

    async function exportTodos(fileFormat) {
        try {
            const params = new URLSearchParams(buildQuery(filters));
            params.set('format', fileFormat);
            const response = await fetch(
                `${API_URL}/todos/export?${params.toString()}`
            );
            if (!response.ok) throw new Error();

            const url = URL.createObjectURL(await response.blob());
            const link = document.createElement('a');
            link.href = url;
            link.download = `todos-${new Date().toISOString().slice(0, 10)}.${fileFormat}`;
            link.click();
            URL.revokeObjectURL(url);

            message.success(`Exported todos as ${fileFormat.toUpperCase()}`);
        } catch {
            message.error('Could not export todos.');
        }
    }

    const activeTodos = todoList.filter((todo) => !todo.completed);
    const completedTodos = todoList.filter((todo) => todo.completed);
    const uncategorized = activeTodos.filter(
        (todo) => todo.category_id === null
    );

    return (
        <>
            <TodoFilters
                filters={filters}
                onChange={setFilters}
                onReset={() => setFilters(DEFAULT_FILTERS)}
                onExport={exportTodos}
                categories={categories}
                hasFilters={hasFilters}
            />
            <Spin spinning={loading}>
                {loadError && (
                    <Alert
                        type="error"
                        showIcon
                        title="Could not load your todos"
                        description="Check that the backend is running, then try again."
                        action={
                            <Button size="small" onClick={() => fetchTodos()}>
                                Retry
                            </Button>
                        }
                        style={{ marginBottom: 16 }}
                    />
                )}
                {hasFilters &&
                    !loading &&
                    !loadError &&
                    todoList.length === 0 && (
                        <Empty description="No todos match your filters" />
                    )}
                {categories.map((category) => {
                    const matching = activeTodos.filter(
                        (todo) => todo.category_id === category.id
                    );
                    if (hasFilters && matching.length === 0) return null;
                    return (
                        <TodoCard
                            key={category.id}
                            title={category.name}
                            todos={matching}
                            onDelete={deleteTodo}
                            onToggle={toggleTodo}
                            emptyText="No active todos in this category"
                        />
                    );
                })}
                {uncategorized.length > 0 && (
                    <TodoCard
                        title="Uncategorized"
                        todos={uncategorized}
                        onDelete={deleteTodo}
                        onToggle={toggleTodo}
                    />
                )}
                {completedTodos.length > 0 && (
                    <TodoCard
                        title="Completed"
                        todos={completedTodos}
                        onDelete={deleteTodo}
                        onToggle={toggleTodo}
                        categoryNames={categoryNames}
                    />
                )}
            </Spin>
        </>
    );
}
