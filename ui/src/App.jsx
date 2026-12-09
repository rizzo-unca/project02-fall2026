import React, { useState, useEffect } from 'react';
import { App as AntApp, ConfigProvider, Layout, Typography } from 'antd';
import './globals.css';
import Todos from './Todos';
import CreateTodo from './CreateTodo';
import Categories from './Categories';

const API_URL = 
    import.meta.env.VITE_API_URL !== undefined
        ? import.meta.env.VITE_API_URL
        : 'http://localhost:8000';

function TodoApp() {
    const { message } = AntApp.useApp();
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [categories, setCategories] = useState([]);

    async function fetchCategories() {
        try {
            const response = await fetch(`${API_URL}/categories`);
            if (!response.ok) throw new Error();
            setCategories(await response.json());
        } catch {
            message.error('Could not load categories.');
        }
    }

    useEffect(() => {
        fetchCategories();
    }, []);

    function refreshTodos() {
        setRefreshTrigger((prev) => prev + 1);
    }

    function onCategoriesChanged() {
        fetchCategories();
        refreshTodos();
    }

    return (
        <Layout style={{ minHeight: '100vh', background: '#f0f0f0' }}>
            <Layout.Header
                style={{ background: '#01796F', textAlign: 'center' }}
            >
                <Typography.Title
                    level={2}
                    style={{ margin: 0, lineHeight: '64px' }}
                >
                    TODO List
                </Typography.Title>
            </Layout.Header>
            <Layout.Content className="page-content">
                <Todos
                    API_URL={API_URL}
                    refreshTrigger={refreshTrigger}
                    categories={categories}
                />
                <CreateTodo
                    API_URL={API_URL}
                    onTodoCreated={refreshTodos}
                    categories={categories}
                />
                <Categories
                    API_URL={API_URL}
                    categories={categories}
                    onCategoriesChanged={onCategoriesChanged}
                />
            </Layout.Content>
        </Layout>
    );
}

export default function App() {
    return (
        <ConfigProvider
            theme={{
                token: { colorPrimary: '#01796F', colorTextLightSolid: '#000' },
            }}
        >
            <AntApp>
                <TodoApp />
            </AntApp>
        </ConfigProvider>
    );
}
