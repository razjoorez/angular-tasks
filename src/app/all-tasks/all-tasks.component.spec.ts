import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AllTasksComponent } from './all-tasks.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { ReactiveFormsModule } from '@angular/forms';
import { TasksService } from '../services/tasks.service';
import { Task } from '../model/task';
import { BehaviorSubject } from 'rxjs';
import { EditTaskComponent } from '../edit-task/edit-task.component';
import { MatTableDataSource } from '@angular/material/table';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';

describe('AllTasksComponent', () => {
  let component: AllTasksComponent;
  let fixture: ComponentFixture<AllTasksComponent>;
  let mockTasksService: jasmine.SpyObj<TasksService>;
  let mockDialog: jasmine.SpyObj<MatDialog>;
  let tasksSubject: BehaviorSubject<Task[]>;

  const mockTasks: Task[] = [
    { id: '1', name: 'Task One', description: 'Description one', completed: false },
    { id: '2', name: 'Task Two', description: 'Description two', completed: true },
    { id: '3', name: 'Another Task', description: 'Description three', completed: false }
  ];

  beforeEach(async () => {
    tasksSubject = new BehaviorSubject<Task[]>(mockTasks);

    mockTasksService = jasmine.createSpyObj('TasksService', ['deleteTask'], {
      tasks$: tasksSubject
    });

    mockDialog = jasmine.createSpyObj('MatDialog', ['open']);

    await TestBed.configureTestingModule({
      declarations: [AllTasksComponent],
      providers: [
        { provide: TasksService, useValue: mockTasksService },
        { provide: MatDialog, useValue: mockDialog }
      ],
      imports: [
        CommonModule,
        MatDialogModule,
        MatTableModule,
        MatPaginatorModule,
        MatFormFieldModule,
        MatIconModule,
        MatSelectModule,
        ReactiveFormsModule,
        BrowserAnimationsModule,
        MatAutocompleteModule,
        MatInputModule,
        MatButtonModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AllTasksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize displayedColumns correctly', () => {
      expect(component.displayedColumns).toEqual(['name', 'description', 'Action']);
    });

    it('should initialize searchControl as empty FormControl', () => {
      expect(component.searchControl).toBeTruthy();
      expect(component.searchControl.value).toBe('');
    });

    it('should subscribe to tasks$ and populate tasks array', () => {
      expect(component.tasks).toEqual(mockTasks);
    });

    it('should initialize dataSource with tasks', () => {
      expect(component.dataSource).toBeInstanceOf(MatTableDataSource);
      expect(component.dataSource.data).toEqual(mockTasks);
    });

    it('should update tasks when tasks$ emits new values', () => {
      const newTasks: Task[] = [
        { id: '4', name: 'New Task', description: 'New description', completed: false }
      ];

      tasksSubject.next(newTasks);

      expect(component.tasks).toEqual(newTasks);
      expect(component.dataSource.data).toEqual(newTasks);
    });
  });

  describe('ngAfterViewInit', () => {
    it('should assign paginator to dataSource', () => {
      component.ngAfterViewInit();
      expect(component.dataSource.paginator).toBe(component.paginator);
    });
  });

  describe('openEditDialog', () => {
    it('should open dialog with EditTaskComponent and correct data', () => {
      const task: Task = { id: '1', name: 'Test Task', description: 'Test Description', completed: false };

      component.openEditDialog(task);

      expect(mockDialog.open).toHaveBeenCalledWith(EditTaskComponent, {
        data: { id: '1', name: 'Test Task', description: 'Test Description' }
      });
    });

    it('should pass only id, name, and description to dialog', () => {
      const task: Task = { id: '2', name: 'Another Task', description: 'Another Description', completed: true };

      component.openEditDialog(task);

      const dialogData = mockDialog.open.calls.mostRecent().args[1]?.data as { id: string; name: string; description: string; completed?: boolean };
      expect(dialogData).toEqual({ id: '2', name: 'Another Task', description: 'Another Description' });
      expect(dialogData.completed).toBeUndefined();
    });
  });

  describe('deleteTask', () => {
    it('should call taskService.deleteTask with task id', () => {
      const task: Task = { id: '1', name: 'Task', description: 'Desc', completed: false };

      component.deleteTask(task);

      expect(mockTasksService.deleteTask).toHaveBeenCalledWith('1');
    });

    it('should call getFilteredValues after deleting task', () => {
      spyOn(component, 'getFilteredValues');
      const task: Task = { id: '1', name: 'Task', description: 'Desc', completed: false };

      component.deleteTask(task);

      expect(component.getFilteredValues).toHaveBeenCalled();
    });
  });

  describe('_filter (private method tested via filteredTasks)', () => {
    it('should filter tasks by name case-insensitively', fakeAsync(() => {
      let filteredResults: Task[] = [];

      component.filteredTasks.subscribe(tasks => {
        filteredResults = tasks;
      });

      component.searchControl.setValue('task');
      tick();

      expect(filteredResults.length).toBe(3);
    }));

    it('should return tasks matching partial name', fakeAsync(() => {
      let filteredResults: Task[] = [];

      component.filteredTasks.subscribe(tasks => {
        filteredResults = tasks;
      });

      component.searchControl.setValue('One');
      tick();

      expect(filteredResults.length).toBe(1);
      expect(filteredResults[0].name).toBe('Task One');
    }));

    it('should return empty array when no tasks match', fakeAsync(() => {
      let filteredResults: Task[] = [];

      component.filteredTasks.subscribe(tasks => {
        filteredResults = tasks;
      });

      component.searchControl.setValue('xyz');
      tick();

      expect(filteredResults.length).toBe(0);
    }));

    it('should return all tasks when search is empty', fakeAsync(() => {
      let filteredResults: Task[] = [];

      component.filteredTasks.subscribe(tasks => {
        filteredResults = tasks;
      });

      component.searchControl.setValue('');
      tick();

      expect(filteredResults.length).toBe(3);
    }));

    it('should handle null value in search', fakeAsync(() => {
      let filteredResults: Task[] = [];

      component.filteredTasks.subscribe(tasks => {
        filteredResults = tasks;
      });

      component.searchControl.setValue(null);
      tick();

      expect(filteredResults.length).toBe(3);
    }));
  });

  describe('taskClicked', () => {
    it('should set dataSource to all tasks when task is null', () => {
      component.taskClicked(null as unknown as Task);

      expect(component.dataSource.data).toEqual(mockTasks);
    });

    it('should set dataSource to only the selected task', () => {
      const selectedTask: Task = { id: '1', name: 'Task One', description: 'Description one', completed: false };

      component.taskClicked(selectedTask);

      expect(component.dataSource.data).toEqual([selectedTask]);
      expect(component.dataSource.data.length).toBe(1);
    });

    it('should create new MatTableDataSource when task is clicked', () => {
      const selectedTask: Task = { id: '2', name: 'Task Two', description: 'Description two', completed: true };
      const originalDataSource = component.dataSource;

      component.taskClicked(selectedTask);

      expect(component.dataSource).not.toBe(originalDataSource);
    });
  });

  describe('getFilteredValues', () => {
    it('should initialize filteredTasks observable', () => {
      expect(component.filteredTasks).toBeTruthy();
    });

    it('should emit initial value with startWith', fakeAsync(() => {
      let emitCount = 0;

      component.getFilteredValues();
      component.filteredTasks.subscribe(() => {
        emitCount++;
      });
      tick();

      expect(emitCount).toBeGreaterThanOrEqual(1);
    }));

    it('should update filteredTasks when called multiple times', () => {
      const originalFilteredTasks = component.filteredTasks;

      component.getFilteredValues();

      expect(component.filteredTasks).not.toBe(originalFilteredTasks);
    });
  });

  describe('ngOnChanges', () => {
    it('should log changes to console', () => {
      spyOn(console, 'log');
      const changes = {};

      component.ngOnChanges(changes as any);

      expect(console.log).toHaveBeenCalledWith(changes);
    });
  });
});
