import { DomainEvent } from '../../../../core/domain/domain-event';

export class ProjectUpdatedEventDomain implements DomainEvent {
  readonly ocurredAt: Date = new Date();

  constructor(
    public readonly projectId: string,
    public readonly actorId: string,
    public readonly updatedFields: string[],
  ) {}
}
