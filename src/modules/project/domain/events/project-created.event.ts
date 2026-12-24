import { DomainEvent } from '../../../../core/domain/domain-event';

export class ProjectCreatedDomainEvent implements DomainEvent {
  readonly ocurredAt: Date = new Date();

  constructor(
    public readonly projectId: string,
    public readonly ownerId: string,
  ) {}
}
