import { TestBed } from '@angular/core/testing';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TasksService);
  });

  describe('Service Creation', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should initialize with default tasks', () => {
      const tasks = service.tasks$.getValue();
      expect(tasks.length).toBe(6);
    });

    it('should have initTasks with correct structure', () => {
      const tasks = service.tasks$.getValue();
      tasks.forEach(task => {
        expect(task.id).toBeDefined();
        expect(task.name).toBeDefined();
        expect(task.description).toBeDefined();
        expect(task.completed).toBeDefined();
      });
    });

    it('should have tasks$ as BehaviorSubject', () => {
      expect(service.tasks$).toBeTruthy();
      expect(typeof service.tasks$.subscribe).toBe('function');
      expect(typeof service.tasks$.getValue).toBe('function');
    });
  });

  describe('getTasks', () => {
    it('should return tasks$ BehaviorSubject', () => {
      const result = service.getTasks();
      expect(result).toBe(service.tasks$);
    });

    it('should return observable that emits current tasks', (done) => {
      service.getTasks().subscribe(tasks => {
        expect(tasks.length).toBe(6);
        done();
      });
    });
  });

  describe('addTask', () => {
    it('should add a new task to the tasks list', () => {
      const initialLength = service.tasks$.getValue().length;

      service.addTask('New Task', 'New Description');

      const tasks = service.tasks$.getValue();
      expect(tasks.length).toBe(initialLength + 1);
    });

    it('should add task with correct name and description', () => {
      service.addTask('Test Task', 'Test Description');

      const tasks = service.tasks$.getValue();
      const addedTask = tasks[tasks.length - 1];

      expect(addedTask.name).toBe('Test Task');
      expect(addedTask.description).toBe('Test Description');
    });

    it('should add task with completed set to false', () => {
      service.addTask('New Task', 'Description');

      const tasks = service.tasks$.getValue();
      const addedTask = tasks[tasks.length - 1];

      expect(addedTask.completed).toBe(false);
    });

    it('should generate a unique id for new task', () => {
      service.addTask('Task 1', 'Description 1');
      service.addTask('Task 2', 'Description 2');

      const tasks = service.tasks$.getValue();
      const task1 = tasks[tasks.length - 2];
      const task2 = tasks[tasks.length - 1];

      expect(task1.id).toBeDefined();
      expect(task2.id).toBeDefined();
      expect(task1.id).not.toBe(task2.id);
    });

    it('should emit new tasks array to subscribers', (done) => {
      let emitCount = 0;

      service.tasks$.subscribe(tasks => {
        emitCount++;
        if (emitCount === 2) {
          expect(tasks.length).toBe(7);
          done();
        }
      });

      service.addTask('New Task', 'Description');
    });

    it('should preserve existing tasks when adding new task', () => {
      const initialTasks = [...service.tasks$.getValue()];

      service.addTask('New Task', 'Description');

      const currentTasks = service.tasks$.getValue();
      initialTasks.forEach((initialTask, index) => {
        expect(currentTasks[index]).toEqual(initialTask);
      });
    });
  });

  describe('updateTask', () => {
    it('should update task name by id', () => {
      service.updateTask('1', 'Updated Name', 'Practice Chopin Nocturne 30 minutes a day ');

      const tasks = service.tasks$.getValue();
      const updatedTask = tasks.find(t => t.id === '1');

      expect(updatedTask?.name).toBe('Updated Name');
    });

    it('should update task description by id', () => {
      service.updateTask('1', 'Piano', 'Updated Description');

      const tasks = service.tasks$.getValue();
      const updatedTask = tasks.find(t => t.id === '1');

      expect(updatedTask?.description).toBe('Updated Description');
    });

    it('should update both name and description', () => {
      service.updateTask('2', 'New Name', 'New Description');

      const tasks = service.tasks$.getValue();
      const updatedTask = tasks.find(t => t.id === '2');

      expect(updatedTask?.name).toBe('New Name');
      expect(updatedTask?.description).toBe('New Description');
    });

    it('should not change other task properties', () => {
      const originalTask = service.tasks$.getValue().find(t => t.id === '1');
      const originalCompleted = originalTask?.completed;

      service.updateTask('1', 'New Name', 'New Description');

      const updatedTask = service.tasks$.getValue().find(t => t.id === '1');
      expect(updatedTask?.completed).toBe(originalCompleted);
      expect(updatedTask?.id).toBe('1');
    });

    it('should not modify other tasks', () => {
      const originalTasks = service.tasks$.getValue().filter(t => t.id !== '1');

      service.updateTask('1', 'Updated', 'Updated');

      const currentTasks = service.tasks$.getValue().filter(t => t.id !== '1');
      expect(currentTasks).toEqual(originalTasks);
    });

    it('should emit updated tasks array to subscribers', (done) => {
      let emitCount = 0;

      service.tasks$.subscribe(tasks => {
        emitCount++;
        if (emitCount === 2) {
          const updatedTask = tasks.find(t => t.id === '1');
          expect(updatedTask?.name).toBe('Emitted Name');
          done();
        }
      });

      service.updateTask('1', 'Emitted Name', 'Emitted Description');
    });

    it('should handle non-existent id without error', () => {
      const initialTasks = [...service.tasks$.getValue()];

      expect(() => {
        service.updateTask('non-existent-id', 'Name', 'Description');
      }).not.toThrow();

      const currentTasks = service.tasks$.getValue();
      expect(currentTasks).toEqual(initialTasks);
    });

    it('should maintain tasks array length after update', () => {
      const initialLength = service.tasks$.getValue().length;

      service.updateTask('1', 'Updated', 'Updated');

      expect(service.tasks$.getValue().length).toBe(initialLength);
    });
  });

  describe('deleteTask', () => {
    it('should remove task by id', () => {
      const initialLength = service.tasks$.getValue().length;

      service.deleteTask('1');

      const tasks = service.tasks$.getValue();
      expect(tasks.length).toBe(initialLength - 1);
    });

    it('should remove the correct task', () => {
      service.deleteTask('1');

      const tasks = service.tasks$.getValue();
      const deletedTask = tasks.find(t => t.id === '1');

      expect(deletedTask).toBeUndefined();
    });

    it('should preserve other tasks after deletion', () => {
      const taskToKeep = service.tasks$.getValue().find(t => t.id === '2');

      service.deleteTask('1');

      const tasks = service.tasks$.getValue();
      const keptTask = tasks.find(t => t.id === '2');

      expect(keptTask).toEqual(taskToKeep);
    });

    it('should emit updated tasks array to subscribers', (done) => {
      let emitCount = 0;

      service.tasks$.subscribe(tasks => {
        emitCount++;
        if (emitCount === 2) {
          expect(tasks.find(t => t.id === '1')).toBeUndefined();
          done();
        }
      });

      service.deleteTask('1');
    });

    it('should handle non-existent id without error', () => {
      const initialLength = service.tasks$.getValue().length;

      expect(() => {
        service.deleteTask('non-existent-id');
      }).not.toThrow();

      expect(service.tasks$.getValue().length).toBe(initialLength);
    });

    it('should be able to delete multiple tasks', () => {
      const initialLength = service.tasks$.getValue().length;

      service.deleteTask('1');
      service.deleteTask('2');

      expect(service.tasks$.getValue().length).toBe(initialLength - 2);
    });

    it('should be able to delete all tasks', () => {
      const taskIds = service.tasks$.getValue().map(t => t.id);

      taskIds.forEach(id => service.deleteTask(id));

      expect(service.tasks$.getValue().length).toBe(0);
    });
  });

  describe('Integration Tests', () => {
    it('should add then update a task', () => {
      service.addTask('Original Name', 'Original Description');

      const tasks = service.tasks$.getValue();
      const addedTask = tasks[tasks.length - 1];
      const taskId = addedTask.id;

      service.updateTask(taskId, 'Updated Name', 'Updated Description');

      const updatedTasks = service.tasks$.getValue();
      const updatedTask = updatedTasks.find(t => t.id === taskId);

      expect(updatedTask?.name).toBe('Updated Name');
      expect(updatedTask?.description).toBe('Updated Description');
    });

    it('should add then delete a task', () => {
      const initialLength = service.tasks$.getValue().length;

      service.addTask('To Delete', 'Description');
      expect(service.tasks$.getValue().length).toBe(initialLength + 1);

      const addedTask = service.tasks$.getValue()[service.tasks$.getValue().length - 1];
      service.deleteTask(addedTask.id);

      expect(service.tasks$.getValue().length).toBe(initialLength);
    });

    it('should handle multiple operations in sequence', () => {
      service.addTask('Task A', 'Description A');
      service.addTask('Task B', 'Description B');

      const taskA = service.tasks$.getValue().find(t => t.name === 'Task A');
      service.updateTask(taskA!.id, 'Task A Updated', 'Description A Updated');

      const taskB = service.tasks$.getValue().find(t => t.name === 'Task B');
      service.deleteTask(taskB!.id);

      const finalTasks = service.tasks$.getValue();
      expect(finalTasks.find(t => t.name === 'Task A Updated')).toBeTruthy();
      expect(finalTasks.find(t => t.name === 'Task B')).toBeUndefined();
    });
  });

  describe('Initial Tasks Data', () => {
    it('should have Piano task', () => {
      const tasks = service.tasks$.getValue();
      const pianoTask = tasks.find(t => t.id === '1');

      expect(pianoTask?.name).toBe('Piano');
      expect(pianoTask?.description).toBe('Practice Chopin Nocturne 30 minutes a day ');
    });

    it('should have Exercise task', () => {
      const tasks = service.tasks$.getValue();
      const exerciseTask = tasks.find(t => t.id === '2');

      expect(exerciseTask?.name).toBe('Exercise');
      expect(exerciseTask?.description).toBe('Walk at least 20 minutes a day');
    });

    it('should have all initial tasks with completed set to true', () => {
      const tasks = service.tasks$.getValue();

      tasks.forEach(task => {
        expect(task.completed).toBe(true);
      });
    });
  });
});
