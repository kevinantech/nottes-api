import { DomainEvent } from '../../../../core/domain/domain-event';

export class ProjectArchivedDomainEvent implements DomainEvent {
  readonly ocurredAt: Date = new Date();

  constructor(public readonly projectId: string) {}
}
