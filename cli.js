#!/usr/bin/env node
const fs = require("fs").promises;
const { Command } = require("commander");
const program = new Command();
const chalk= require('chalk');

const filePath = "todos.json";


async function readTodos() {
  try {
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    if (err.code === "ENOENT") {
      await fs.writeFile(filePath, JSON.stringify([], null, 2));
      return [];
    } else {
      throw err;
    }
  }
}

async function writeTodos(todos) {
  await fs.writeFile(filePath, JSON.stringify(todos, null, 2));
}

async function addTodo(taskText) {
  const todos = await readTodos();
  const newTodo = { id: Date.now(), task: taskText, done: false };
  todos.push(newTodo);
  await writeTodos(todos);
  console.log(`${chalk.green.bold("✅ Task added!")}`);
}

async function updateTodo(id, newText, done) {
  const todos = await readTodos();
  const index = todos.findIndex((t) => t.id === id);
  if (index !== -1) {
    todos[index].task = newText;
    todos[index].done = done;
    await writeTodos(todos);
    console.log(`${chalk.red.bold('✏️ Task updated!')}`);
  } else {
    console.log("⚠️ Task not found.");
  }
}

async function deleteTodo(id) {
  const todos = await readTodos();
  const filtered = todos.filter((t) => t.id !== id);
  await writeTodos(filtered);
  console.log(`${chalk.red.bold("🗑️ Task deleted!")}`);
}

//
// CLI Setup (Commander)
//
program
  .name("TODOLIST")
  .description("A simple CLI for managing todos")
  .version("1.0.0");

program
  .command("read")
  .description("Read all todos")
  .action(async () => {
    const todos = await readTodos();
    console.log(todos);
  });

program
  .command("add")
  .description("Add a new todo")
  .argument("<task>", "The task to add")
  .action(async (task) => {
    await addTodo(task);
  });

program
  .command("update")
  .description("Update a todo by ID")
  .argument("<id>", "ID of the task")
  .argument("<text>", "New task text")
  .argument("<done>", "Task status (true/false)")
  .action(async (id, text, done) => {
    await updateTodo(Number(id), text, done === "true");
  });

program
  .command("delete")
  .description("Delete a todo by ID")
  .argument("<id>", "ID of the task")
  .action(async (id) => {
    await deleteTodo(Number(id));
  });

program.parse();
